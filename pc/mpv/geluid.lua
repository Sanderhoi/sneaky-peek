-- The small sounds of the app, played by mpv's own process. That way Windows sees one app with one slider in the volume mixer.
-- Messages: load <id> <file>, play <id>, stop <id>, fade <id>, volume <0-100> <yes|no>. Files: 48000 Hz, stereo, 16 bits, without header.
local ffi = require('ffi')
ffi.cdef [[
typedef struct { uint16_t tag, channels; uint32_t rate, bytes; uint16_t align, bits, extra; } SP_FMT;
typedef struct SP_HDR { char *data; uint32_t len, done; uintptr_t user; uint32_t flags, loops; struct SP_HDR *next; uintptr_t reserved; } SP_HDR;
uint32_t waveOutOpen(void **h, uint32_t dev, const SP_FMT *f, uintptr_t cb, uintptr_t inst, uint32_t flags);
uint32_t waveOutPrepareHeader(void *h, SP_HDR *p, uint32_t n);
uint32_t waveOutUnprepareHeader(void *h, SP_HDR *p, uint32_t n);
uint32_t waveOutWrite(void *h, SP_HDR *p, uint32_t n);
uint32_t waveOutReset(void *h);
uint32_t waveOutClose(void *h);
typedef struct { uint32_t a; uint16_t b, c; uint8_t d[8]; } SP_GUID;
typedef struct { void **v; } SP_COM;
int32_t CoInitializeEx(void *r, uint32_t f);
int32_t CoCreateInstance(const SP_GUID *c, void *o, uint32_t x, const SP_GUID *i, SP_COM **p);
]]
local mm, ole, size = ffi.load('winmm'), ffi.load('ole32'), ffi.sizeof('SP_HDR')
local sounds, out = {}, {}

local function close(o) if o.h then mm.waveOutReset(o.h); if o.used then mm.waveOutUnprepareHeader(o.h, o.hdr, size) end; mm.waveOutClose(o.h); o.h = nil; o.used = false end end
local function busy(o) return o.used and bit.band(o.hdr.flags, 1) == 0 end
local function open(o)
  if o.h then return true end; local f, h = ffi.new('SP_FMT', 1, 2, 48000, 192000, 4, 16, 0), ffi.new('void*[1]')
  if mm.waveOutOpen(h, 0xffffffff, f, 0, 0, 0) ~= 0 then return false end; o.h = h[0]; return true
end
local function write(o, s)
  if not open(o) then return false end
  if o.used then if busy(o) then mm.waveOutReset(o.h) end; mm.waveOutUnprepareHeader(o.h, o.hdr, size) end
  o.buf = ffi.new('char[?]', #s); ffi.copy(o.buf, s, #s)
  ffi.fill(o.hdr, size); o.hdr.data = o.buf; o.hdr.len = #s; o.used = true; o.ends = mp.get_time() + #s / 192000
  return mm.waveOutPrepareHeader(o.h, o.hdr, size) == 0 and mm.waveOutWrite(o.h, o.hdr, size) == 0
end
mp.register_script_message('load', function(id, file) local f = io.open(file, 'rb'); if f then sounds[id] = f:read('*a'); f:close() end end)
mp.register_script_message('play', function(id)
  local s, o = sounds[id]; if not s or #s == 0 then return end
  for i = 1, 4 do out[i] = out[i] or { hdr = ffi.new('SP_HDR') }; if not o and not busy(out[i]) then o = out[i] end end
  -- All busy: take the one that is done first, so a quick row of tones does not cut off the music.
  if not o then o = out[1]; for i = 2, 4 do if out[i].ends < o.ends then o = out[i] end end end
  o.id = id; if not write(o, s) then close(o); write(o, s) end -- once more: the headphones may just have been unplugged
  mp.commandv('script-message', 'sounding', id)
end)
mp.register_script_message('stop', function(id) for _, o in ipairs(out) do if o.id == id and busy(o) then mm.waveOutReset(o.h) end end end)
-- Softer in 0.3 seconds: changes what is still to be played. By the clock, because the position Windows gives is far behind at the first sound.
-- Windows has already taken a bit more than 0.1 second ahead, so start there; earlier would be a sudden drop.
mp.register_script_message('fade', function(id)
  for _, o in ipairs(out) do if o.id == id and busy(o) then
    local d, n = ffi.cast('int16_t*', o.buf), o.hdr.len / 2
    local a = math.max(0, math.floor((mp.get_time() - o.ends + 0.1) * 48000) * 2 + n)
    for i = a, n - 1 do d[i] = d[i] * math.max(0, 1 - (i - a) / 28800) end
  end end
end)

-- The slider of this app in the mixer, also while no film is playing
local function guid(a, b, c, ...) return ffi.new('SP_GUID', a, b, c, { ... }) end
local function call(o, n, t, ...) return ffi.cast('int32_t(*)(SP_COM*' .. t .. ')', o.v[n])(o, ...) end
local ready
mp.register_script_message('volume', function(v, m)
  if not ready then ole.CoInitializeEx(nil, 0); ready = true end
  local e, d, s, a = ffi.new('SP_COM*[1]'), ffi.new('SP_COM*[1]'), ffi.new('SP_COM*[1]'), ffi.new('SP_COM*[1]')
  if ole.CoCreateInstance(guid(0xBCDE0395, 0xE52F, 0x467C, 0x8E, 0x3D, 0xC4, 0x57, 0x92, 0x91, 0x69, 0x2E), nil, 23, guid(0xA95664D2, 0x9614, 0x4F35, 0xA7, 0x46, 0xDE, 0x8D, 0xB6, 0x36, 0x17, 0xE6), e) ~= 0 then return end
  if call(e[0], 4, ',int,int,SP_COM**', 0, 1, d) == 0 then
    if call(d[0], 3, ',const SP_GUID*,uint32_t,void*,SP_COM**', guid(0xBFA971F1, 0x4D5E, 0x40BB, 0x93, 0x5E, 0x96, 0x70, 0x39, 0xBF, 0xBE, 0xE4), 23, nil, s) == 0 then
      if call(s[0], 4, ',void*,uint32_t,SP_COM**', nil, 0, a) == 0 then
        call(a[0], 3, ',float,void*', tonumber(v) / 100, nil); call(a[0], 5, ',int,void*', m == 'yes' and 1 or 0, nil); call(a[0], 2, '')
      end
      call(s[0], 2, '')
    end
    call(d[0], 2, '')
  end
  call(e[0], 2, '')
end)
-- The first time takes half a second, so do that now and not at the first sound.
out[1] = { hdr = ffi.new('SP_HDR') }; open(out[1])
mp.register_event('shutdown', function() for _, o in ipairs(out) do close(o) end end)
