// Setzt Symbol und Versionsinfo der exe (ohne Windows/Wine).
const fs=require('fs');const ResEdit=require('resedit');const PE=require('pe-library');
const [,,inp,out,ico]=process.argv;
const exe=PE.NtExecutable.from(fs.readFileSync(inp));const res=PE.NtExecutableResource.from(exe);
const iconFile=ResEdit.Data.IconFile.from(fs.readFileSync(ico));
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries,1,1031,iconFile.icons.map(i=>i.data));
const vi=ResEdit.Resource.VersionInfo.createEmpty();
vi.setFileVersion(3,0,0,0);vi.setProductVersion(3,0,0,0);
vi.setStringValues({lang:1031,codepage:1200},{FileDescription:'WordCop',ProductName:'WordCop',CompanyName:'Jasper',LegalCopyright:'Privater Gebrauch',OriginalFilename:'WordCop.exe',FileVersion:'3.0.0',ProductVersion:'3.0.0'});
vi.outputToResourceEntries(res.entries);res.outputResource(exe);fs.writeFileSync(out,Buffer.from(exe.generate()));console.log('ok');
