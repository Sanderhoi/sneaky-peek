package app.sneakypeek.tv;

import android.content.Context;
import android.graphics.Color;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.view.SurfaceView;
import android.widget.FrameLayout;
import androidx.media3.common.*;
import androidx.media3.common.text.CueGroup;
import androidx.media3.common.util.UnstableApi;
import androidx.media3.datasource.DefaultHttpDataSource;
import androidx.media3.datasource.HttpDataSource;
import androidx.media3.exoplayer.*;
import androidx.media3.exoplayer.source.DefaultMediaSourceFactory;
import androidx.media3.extractor.DefaultExtractorsFactory;
import androidx.media3.extractor.ts.DefaultTsPayloadReaderFactory;
import androidx.media3.ui.AspectRatioFrameLayout;
import androidx.media3.ui.CaptionStyleCompat;
import androidx.media3.ui.SubtitleView;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;
import java.util.ArrayList;
import java.util.List;

/** The video under the app. Every video has a number (turn); news about an older one is dropped. Main thread only. */
@UnstableApi
final class Player implements androidx.media3.common.Player.Listener {
  interface Out { void say(int turn, String what, Object x); }
  private static final long TICK = 500, SEEK_MAX = 15000;

  final FrameLayout view;
  private final AspectRatioFrameLayout frame;
  private final SurfaceView surface;
  private final SubtitleView subs;
  private final Handler h = new Handler(Looper.getMainLooper());
  private final Out out;
  private final ExoPlayer p;
  private int turn;
  private boolean open, ready, waiting;
  private long duration;
  private int seek;
  /* What the numbers of the app mean: group and track */
  private final List<Tracks.Group> groups = new ArrayList<>();
  private final List<Integer> index = new ArrayList<>();

  Player(Context c, String agent, Out out) {
    this.out = out;
    view = new FrameLayout(c); frame = new AspectRatioFrameLayout(c); surface = new SurfaceView(c); subs = new SubtitleView(c);
    frame.addView(surface, -1, -1);
    view.addView(frame, new FrameLayout.LayoutParams(-1, -1, android.view.Gravity.CENTER));
    view.addView(subs, -1, -1);
    subs.setStyle(new CaptionStyleCompat(Color.WHITE, Color.TRANSPARENT, Color.TRANSPARENT, CaptionStyleCompat.EDGE_TYPE_OUTLINE, Color.BLACK, null));
    subs.setApplyEmbeddedFontSizes(false); subs.setFractionalTextSize(0.05f); lift(false);
    surface.setVisibility(android.view.View.GONE);

    DefaultHttpDataSource.Factory http = new DefaultHttpDataSource.Factory().setUserAgent(agent).setAllowCrossProtocolRedirects(true).setConnectTimeoutMs(20000).setReadTimeoutMs(20000);
    /* Channels often start in the middle of a picture sequence */
    DefaultExtractorsFactory ex = new DefaultExtractorsFactory().setConstantBitrateSeekingEnabled(true)
        .setTsExtractorFlags(DefaultTsPayloadReaderFactory.FLAG_ALLOW_NON_IDR_KEYFRAMES | DefaultTsPayloadReaderFactory.FLAG_DETECT_ACCESS_UNITS);
    /* The TV decodes; what it cannot do itself (such as DTS) goes to FFmpeg */
    DefaultRenderersFactory r = new DefaultRenderersFactory(c).setEnableDecoderFallback(true).setExtensionRendererMode(DefaultRenderersFactory.EXTENSION_RENDERER_MODE_ON);
    p = new ExoPlayer.Builder(c, r).setMediaSourceFactory(new DefaultMediaSourceFactory(http, ex))
        .setLoadControl(new DefaultLoadControl.Builder().setBufferDurationsMs(15000, 50000, 1000, 2500).build())
        .setAudioAttributes(new AudioAttributes.Builder().setUsage(C.USAGE_MEDIA).setContentType(C.AUDIO_CONTENT_TYPE_MOVIE).build(), true)
        .setHandleAudioBecomingNoisy(true).build();
    p.setVideoSurfaceView(surface); p.addListener(this); quiet();
  }

  /** Opens a video, paused. Says "ready" as soon as it can play. */
  void open(int turn, String url) {
    stop(); this.turn = turn;
    if (!url.regionMatches(true, 0, "http://", 0, 7) && !url.regionMatches(true, 0, "https://", 0, 8)) { out.say(turn, "error", "address"); return; }
    open = true; quiet(); surface.setVisibility(android.view.View.VISIBLE);
    p.setPlayWhenReady(false); p.setMediaItem(MediaItem.fromUri(Uri.parse(url))); p.prepare();
  }
  void stop() {
    turn = 0; open = ready = waiting = false; duration = 0; seek = 0; groups.clear(); index.clear(); h.removeCallbacksAndMessages(null);
    p.stop(); p.clearMediaItems(); subs.setCues(null); surface.setVisibility(android.view.View.GONE);
  }
  void pause(boolean on) { if (open) p.setPlayWhenReady(!on); }
  void seek(int id, long ms) {
    if (!ready || !p.isCurrentMediaItemSeekable()) { out.say(turn, "seekbad", id); return; }
    seek = id; p.seekTo(ms); int t = turn; h.postDelayed(() -> { if (t == turn && seek == id) sought(); }, SEEK_MAX);
    if (p.getPlaybackState() == androidx.media3.common.Player.STATE_READY) h.post(() -> { if (t == turn && p.getPlaybackState() == androidx.media3.common.Player.STATE_READY) sought(); });
  }
  private void sought() { if (seek == 0) return; int id = seek; seek = 0; out.say(turn, "sought", id); }
  void track(String type, int i) {
    if (!open || i < 0 || i >= groups.size()) return; int t = "TEXT".equals(type) ? C.TRACK_TYPE_TEXT : C.TRACK_TYPE_AUDIO;
    p.setTrackSelectionParameters(p.getTrackSelectionParameters().buildUpon().setTrackTypeDisabled(t, false).setOverrideForType(new TrackSelectionOverride(groups.get(i).getMediaTrackGroup(), index.get(i))).build());
  }
  void subs(boolean on) { p.setTrackSelectionParameters(p.getTrackSelectionParameters().buildUpon().setTrackTypeDisabled(C.TRACK_TYPE_TEXT, !on).build()); if (!on) subs.setCues(null); }
  /** Every video starts with its own sound and without subtitles. */
  private void quiet() { p.setTrackSelectionParameters(p.getTrackSelectionParameters().buildUpon().clearOverrides().setTrackTypeDisabled(C.TRACK_TYPE_TEXT, true).build()); }
  void fit(int i) { frame.setResizeMode(i == 2 ? AspectRatioFrameLayout.RESIZE_MODE_FILL : AspectRatioFrameLayout.RESIZE_MODE_FIT); }
  /** Subtitles go up while the buttons are showing. */
  void lift(boolean on) { subs.setBottomPaddingFraction(on ? 0.40f : 0.07f); }
  void release() { stop(); p.release(); }

  private final Runnable tick = new Runnable() { @Override public void run() {
    if (!ready) return; if (p.isPlaying() && seek == 0) out.say(turn, "time", Math.max(0, p.getCurrentPosition())); h.postDelayed(this, TICK);
  } };

  @Override public void onPlaybackStateChanged(int s) {
    if (!open) return;
    if (s == androidx.media3.common.Player.STATE_READY) {
      if (!ready) {
        ready = true; duration = length();
        JSONObject o = new JSONObject(); try { o.put("duration", duration).put("tracks", tracks()); } catch (JSONException e) { throw new IllegalStateException(e); }
        out.say(turn, "ready", o); h.postDelayed(tick, TICK);
      }
      if (waiting) { waiting = false; out.say(turn, "buffer", false); } sought();
    } else if (s == androidx.media3.common.Player.STATE_BUFFERING) { if (ready && seek == 0 && !waiting) { waiting = true; out.say(turn, "buffer", true); } }
    else if (s == androidx.media3.common.Player.STATE_ENDED) {
      sought(); int t = turn; boolean had = ready; open = ready = false;
      if (had) out.say(t, "end", null); else out.say(t, "error", "empty stream");
    }
  }
  @Override public void onPlayerError(PlaybackException e) {
    if (!open) return; int t = turn; open = ready = false; out.say(t, "error", why(e));
  }
  private static String why(PlaybackException e) {
    for (Throwable c = e; c != null; c = c.getCause()) if (c instanceof HttpDataSource.InvalidResponseCodeException) return "error " + ((HttpDataSource.InvalidResponseCodeException) c).responseCode + " from the provider";
    return e.getErrorCodeName().replace("ERROR_CODE_", "").replace('_', ' ').toLowerCase(java.util.Locale.ROOT);
  }
  private long length() { long d = p.getDuration(); return d == C.TIME_UNSET || p.isCurrentMediaItemDynamic() ? 0 : d; }
  @Override public void onTimelineChanged(Timeline l, int why) { if (!ready) return; long d = length(); if (d != duration) { duration = d; out.say(turn, "duration", d); } }
  @Override public void onTracksChanged(Tracks t) {
    if (!open) return; groups.clear(); index.clear();
    for (Tracks.Group g : t.getGroups()) if (g.getType() == C.TRACK_TYPE_AUDIO || g.getType() == C.TRACK_TYPE_TEXT) for (int i = 0; i < g.length; i++) if (g.isTrackSupported(i)) { groups.add(g); index.add(i); }
    if (ready) out.say(turn, "tracks", tracks());
  }
  private JSONArray tracks() {
    JSONArray a = new JSONArray();
    for (int i = 0; i < groups.size(); i++) {
      Format f = groups.get(i).getTrackFormat(index.get(i)); String lang = f.language != null ? f.language : f.label != null ? f.label : "";
      try { a.put(new JSONObject().put("type", groups.get(i).getType() == C.TRACK_TYPE_TEXT ? "TEXT" : "AUDIO").put("index", i).put("extra_info", new JSONObject().put("language", lang).toString())); } catch (JSONException e) { throw new IllegalStateException(e); }
    }
    return a;
  }
  @Override public void onVideoSizeChanged(VideoSize v) { if (v.width > 0 && v.height > 0) frame.setAspectRatio(v.width * v.pixelWidthHeightRatio / v.height); }
  @Override public void onCues(CueGroup c) { subs.setCues(c.cues); }
  /** Paused from outside, for example by another app that wants the sound. */
  @Override public void onPlayWhenReadyChanged(boolean play, int why) {
    if (ready && !play && why != androidx.media3.common.Player.PLAY_WHEN_READY_CHANGE_REASON_USER_REQUEST && why != androidx.media3.common.Player.PLAY_WHEN_READY_CHANGE_REASON_END_OF_MEDIA_ITEM) out.say(turn, "paused", null);
  }
}
