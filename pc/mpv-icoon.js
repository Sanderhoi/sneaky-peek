/* Gives the video player our icon and name: Windows shows those in the volume mixer. Usage: node mpv-icoon.js <mpv.exe> <icon.ico> <name> */
const fs = require('fs'), R = require('resedit'), [, , exe, ico, name] = process.argv;
const pe = R.NtExecutable.from(fs.readFileSync(exe), { ignoreCert: true }), res = R.NtExecutableResource.from(pe);
const icons = R.Data.IconFile.from(fs.readFileSync(ico)).icons.map(i => i.data), groups = R.Resource.IconGroupEntry.fromEntries(res.entries);
if (!groups.length) throw new Error('no icon in ' + exe);
for (const g of groups) R.Resource.IconGroupEntry.replaceIconsForResource(res.entries, g.id, g.lang, icons);
for (const v of R.Resource.VersionInfo.fromEntries(res.entries)) { for (const l of v.getAllLanguagesForStringValues()) v.setStringValues(l, { FileDescription: name, ProductName: name + ' (mpv)' }); v.outputToResourceEntries(res.entries); }
res.outputResource(pe); fs.writeFileSync(exe, Buffer.from(pe.generate()));
