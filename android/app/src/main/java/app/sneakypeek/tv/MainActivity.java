package app.sneakypeek.tv;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.text.Editable;
import android.text.InputType;
import android.text.TextWatcher;
import android.util.SparseIntArray;
import android.view.*;
import android.view.inputmethod.EditorInfo;
import android.view.inputmethod.InputMethodManager;
import android.webkit.*;
import android.widget.EditText;
import android.widget.FrameLayout;
import androidx.media3.common.util.UnstableApi;
import org.json.JSONObject;

/** Sneaky Peek for Android TV: below the video, on top the same app as on the Samsung TV, in a see-through web page. */
@UnstableApi
public final class MainActivity extends Activity {
  private static final String PAGE = "file:///android_asset/index.html";
  /* Buttons of the remote, with the numbers the app knows them by */
  private static final SparseIntArray KEYS = new SparseIntArray();
  static {
    int[] k = { KeyEvent.KEYCODE_DPAD_LEFT, 37, KeyEvent.KEYCODE_DPAD_UP, 38, KeyEvent.KEYCODE_DPAD_RIGHT, 39, KeyEvent.KEYCODE_DPAD_DOWN, 40,
        KeyEvent.KEYCODE_DPAD_CENTER, 13, KeyEvent.KEYCODE_ENTER, 13, KeyEvent.KEYCODE_NUMPAD_ENTER, 13, KeyEvent.KEYCODE_BUTTON_A, 13, KeyEvent.KEYCODE_BACK, 10009, KeyEvent.KEYCODE_ESCAPE, 10009, KeyEvent.KEYCODE_BUTTON_B, 10009,
        KeyEvent.KEYCODE_MEDIA_PLAY, 415, KeyEvent.KEYCODE_MEDIA_PAUSE, 19, KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE, 10252, KeyEvent.KEYCODE_MEDIA_STOP, 413, KeyEvent.KEYCODE_MEDIA_REWIND, 412, KeyEvent.KEYCODE_MEDIA_FAST_FORWARD, 417,
        KeyEvent.KEYCODE_CHANNEL_UP, 427, KeyEvent.KEYCODE_CHANNEL_DOWN, 428, KeyEvent.KEYCODE_PAGE_UP, 427, KeyEvent.KEYCODE_PAGE_DOWN, 428, KeyEvent.KEYCODE_PROG_YELLOW, 405 };
    for (int i = 0; i < k.length; i += 2) KEYS.put(k[i], k[i + 1]);
    for (int i = 0; i < 10; i++) { KEYS.put(KeyEvent.KEYCODE_0 + i, 48 + i); KEYS.put(KeyEvent.KEYCODE_NUMPAD_0 + i, 48 + i); }
  }

  private FrameLayout root, stage;
  private WebView web;
  private Player player;
  private EditText field;
  private boolean dead, pressed;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    root = new FrameLayout(this); root.setBackgroundColor(Color.BLACK); stage = new FrameLayout(this);
    root.addView(stage, new FrameLayout.LayoutParams(-1, -1, Gravity.CENTER)); setContentView(root); full();
    /* The app is 16:9; on another shape it stays in the middle */
    root.addOnLayoutChangeListener((v, l, t, r, bo, ol, ot, or, ob) -> {
      int w = r - l, h = bo - t, sw = Math.min(w, h * 16 / 9), sh = Math.min(h, w * 9 / 16); ViewGroup.LayoutParams p = stage.getLayoutParams();
      if (w > 0 && h > 0 && (p.width != sw || p.height != sh)) { p.width = sw; p.height = sh; stage.post(() -> stage.setLayoutParams(p)); }
    });
    String agent = WebSettings.getDefaultUserAgent(this).replace("; wv", "").replaceAll(" Version/\\S+", "");
    player = new Player(this, agent, (turn, what, x) -> js("AND.on(" + turn + ",'" + what + "'," + (x == null ? "null" : x instanceof String ? JSONObject.quote((String) x) : x.toString()) + ")"));
    stage.addView(player.view, -1, -1); web(agent);
  }

  @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
  private void web(String agent) {
    if ((getApplicationInfo().flags & android.content.pm.ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
    web = new WebView(this); web.setBackgroundColor(Color.TRANSPARENT); web.setOverScrollMode(View.OVER_SCROLL_NEVER); web.setVerticalScrollBarEnabled(false); web.setHorizontalScrollBarEnabled(false);
    WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setUserAgentString(agent);
    s.setUseWideViewPort(true); s.setLoadWithOverviewMode(true); s.setSupportZoom(false); s.setTextZoom(100); s.setMediaPlaybackRequiresUserGesture(false);
    /* Providers do not allow web pages to read their answers. This page is our own, comes with the app and never goes anywhere else (see below). */
    s.setAllowFileAccess(true); s.setAllowUniversalAccessFromFileURLs(true); s.setAllowContentAccess(false); s.setGeolocationEnabled(false);
    web.addJavascriptInterface(new Door(), "ANDROID");
    web.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
      @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
      /* The TV ran out of memory: start the page again instead of closing */
      @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
        player.stop(); awake(false); closeField(); stage.removeView(v); v.destroy(); if (v == web) web(agent); return true;
      }
    });
    stage.addView(web, 1, new FrameLayout.LayoutParams(-1, -1)); web.requestFocus(); web.loadUrl(PAGE);
  }
  private void js(String s) { if (!dead && web != null) web.evaluateJavascript(s, null); }
  private void awake(boolean on) { if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); }

  /** Everything the page may ask of the TV. Arrives on another thread. */
  private final class Door {
    @JavascriptInterface public void open(int turn, String url) { ui(() -> player.open(turn, url)); }
    @JavascriptInterface public void stop() { ui(() -> player.stop()); }
    @JavascriptInterface public void pause(boolean on) { ui(() -> player.pause(on)); }
    @JavascriptInterface public void seek(int id, double ms) { ui(() -> player.seek(id, (long) ms)); }
    @JavascriptInterface public void track(String type, int i) { ui(() -> player.track(type, i)); }
    @JavascriptInterface public void subs(boolean on) { ui(() -> player.subs(on)); }
    @JavascriptInterface public void fit(int i) { ui(() -> player.fit(i)); }
    @JavascriptInterface public void lift(boolean on) { ui(() -> player.lift(on)); }
    @JavascriptInterface public void awake(boolean on) { ui(() -> MainActivity.this.awake(on)); }
    @JavascriptInterface public void edit(String value, String hint, String kind) { ui(() -> openField(value, hint, kind)); }
    @JavascriptInterface public void quit() { ui(() -> finishAndRemoveTask()); }
    private void ui(Runnable r) { runOnUiThread(() -> { if (!dead) r.run(); }); }
  }

  /* ---------- typing: a line of our own above the keyboard of the TV, so the keyboard never covers it ---------- */
  private void openField(String value, String hint, String kind) {
    closeField();
    float u = stage.getHeight() / 1080f; int pad = Math.round(30 * u);
    EditText f = new EditText(this) {
      @Override public boolean onKeyPreIme(int code, KeyEvent e) { if (code == KeyEvent.KEYCODE_BACK) { if (e.getAction() == KeyEvent.ACTION_UP) endField(65385); return true; } return super.onKeyPreIme(code, e); }
    };
    field = f; pressed = false; GradientDrawable bg = new GradientDrawable(); bg.setColor(0xF0181B22); bg.setCornerRadius(24 * u); bg.setStroke(Math.round(4 * u), Color.WHITE);
    f.setBackground(bg); f.setTextColor(Color.WHITE); f.setHintTextColor(0x99FFFFFF); f.setTextSize(android.util.TypedValue.COMPLEX_UNIT_PX, 40 * u); f.setPadding(pad, pad, pad, pad);
    f.setInputType(InputType.TYPE_CLASS_TEXT | ("password".equals(kind) ? InputType.TYPE_TEXT_VARIATION_PASSWORD : "text".equals(kind) ? InputType.TYPE_TEXT_FLAG_NO_SUGGESTIONS : InputType.TYPE_TEXT_VARIATION_URI));
    f.setSingleLine(true); if ("password".equals(kind)) f.setTransformationMethod(android.text.method.PasswordTransformationMethod.getInstance());
    f.setImeOptions(EditorInfo.IME_ACTION_DONE | EditorInfo.IME_FLAG_NO_FULLSCREEN | EditorInfo.IME_FLAG_NO_EXTRACT_UI);
    f.setHint(hint); f.setText(value); f.setSelection(f.length());
    f.addTextChangedListener(new TextWatcher() {
      @Override public void beforeTextChanged(CharSequence s, int a, int b, int c) {}
      @Override public void onTextChanged(CharSequence s, int a, int b, int c) {}
      @Override public void afterTextChanged(Editable e) { if (field == f) js("AND.typed(" + JSONObject.quote(e.toString()) + ")"); }
    });
    f.setOnEditorActionListener((v, a, e) -> { if (e == null || e.getAction() == KeyEvent.ACTION_DOWN) endField(13); return true; });
    FrameLayout.LayoutParams p = new FrameLayout.LayoutParams(Math.round(1200 * u), -2, Gravity.TOP | Gravity.CENTER_HORIZONTAL); p.topMargin = Math.round(60 * u);
    stage.addView(f, p); f.requestFocus();
    f.post(() -> { if (field == f) ime().showSoftInput(f, 0); });
  }
  private InputMethodManager ime() { return (InputMethodManager) getSystemService(Context.INPUT_METHOD_SERVICE); }
  private void closeField() { if (field == null) return; EditText f = field; field = null; ime().hideSoftInputFromWindow(f.getWindowToken(), 0); stage.removeView(f); if (web != null) web.requestFocus(); }
  private void endField(int key) { if (field == null) return; closeField(); js("AND.done(" + key + ")"); }

  @SuppressLint("RestrictedApi")
  @Override public boolean dispatchKeyEvent(KeyEvent e) {
    int c = e.getKeyCode(); boolean down = e.getAction() == KeyEvent.ACTION_DOWN;
    if (field != null) {
      /* Without a keyboard on the screen the arrows still have to work */
      if (c == KeyEvent.KEYCODE_DPAD_UP || c == KeyEvent.KEYCODE_DPAD_DOWN) { if (down) endField(c == KeyEvent.KEYCODE_DPAD_UP ? 38 : 40); return true; }
      if (c == KeyEvent.KEYCODE_DPAD_CENTER || c == KeyEvent.KEYCODE_ENTER || c == KeyEvent.KEYCODE_NUMPAD_ENTER) { if (down) pressed = true; else if (pressed) endField(13); return true; } /* not the release of the press that opened it */
      return super.dispatchKeyEvent(e);
    }
    int k = KEYS.get(c, 0); if (k == 0) return super.dispatchKeyEvent(e);
    if (down || e.getAction() == KeyEvent.ACTION_UP) js("AND.key(" + k + "," + down + "," + (e.getRepeatCount() > 0) + ")");
    return true;
  }

  private void full() {
    getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    if (Build.VERSION.SDK_INT >= 28) { WindowManager.LayoutParams a = getWindow().getAttributes(); a.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES; getWindow().setAttributes(a); }
  }
  @Override public void onWindowFocusChanged(boolean on) { super.onWindowFocusChanged(on); if (on) full(); }
  /* To another app and back: the page hears it (visibilitychange), saves where you were and opens the video again later. The connection closes at once. */
  @Override protected void onStop() { if (field != null) endField(65385); player.stop(); web.onPause(); super.onStop(); }
  @Override protected void onStart() { super.onStart(); if (web != null) web.onResume(); }
  @Override protected void onDestroy() { dead = true; player.release(); WebView w = web; web = null; stage.removeAllViews(); w.destroy(); super.onDestroy(); }
}
