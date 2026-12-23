const fs=require('node:fs'),path=require('node:path')
const {execFileSync}=require('node:child_process')
const lessons={'train-bridge':'火车过桥','chicken-rabbit':'鸡兔同笼'}
process.chdir(path.resolve(__dirname,'..'))
fs.mkdirSync('publish/offline',{recursive:true})
fs.writeFileSync('publish/.nojekyll','')
fs.cpSync('site','publish',{recursive:true})
fs.cpSync('materials','publish/materials',{recursive:true})
for(const [id,title] of Object.entries(lessons)){
 const dir=path.join('lessons',id)
 execFileSync(process.execPath,['build.cjs'],{cwd:dir,stdio:'inherit'})
 fs.cpSync(dir+'/dist','publish/'+id,{recursive:true})
 fs.copyFileSync(dir+'/offline/'+title+'.html','publish/offline/'+id+'.html')
 const entry='publish/'+id+'/index.html'
 const html=fs.readFileSync(entry,'utf8')
 const changed=html.replace(/<div class="brand">([\s\S]*?)<\/div>\s*<\/div>\s*<nav/,(_,inside)=>'<a class="brand" style="color:inherit;text-decoration:none;pointer-events:auto" aria-label="返回数学探险号首页" title="返回课程首页" href="../">'+inside+'</div></a>\n<nav')
 if(!changed.includes('返回数学探险号首页'))throw new Error('Check the header of '+id)
 fs.writeFileSync(entry,changed)
 console.log(title,entry)
}
