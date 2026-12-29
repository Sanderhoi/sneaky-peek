/* Only in the Android version, after the rest: subtitles go up while the buttons are showing. */
(function () { var o = P.osd, was = null; P.osd = function (on) { o(on); on = $('osd').classList.contains('on'); if (on !== was) { was = on; ANDROID.lift(on); } }; })();
