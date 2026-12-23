const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')

const read = file => fs.readFileSync(file, 'utf8')
const illustrations = read('handout.html').match(/<svg width="0"[\s\S]+?<\/svg>/)[0]
const template = read('page.html').replace('<main>', () => '<main>'+illustrations).replace('/*LAND*/', () => read('land.svg')).replace('/*CSS*/', () => read('styles.css'))
const js = esbuild.buildSync({
  entryPoints: ['app.js'], bundle: true, minify: true, write: false,
  legalComments: 'inline', target: 'es2020'
}).outputFiles[0].text
const license = '/*\n' + read('node_modules/three/LICENSE') + '*/\n'
const voice = Object.keys(JSON.parse(read('voice.json'))).filter(id=>!id.startsWith('film'))
const sources = Object.fromEntries(voice.map(id => [id, 'voice/' + id + '.mp3']))
sources.music = 'theme.mp3'

function bundle(offline) {
  function media(file) {
    const data = fs.readFileSync(file)
    if (data.length < 4000) throw new Error('Missing or incomplete media: ' + file)
    if (offline) {
      const type = file.endsWith('.mp4') ? 'video/mp4' : 'audio/mpeg'
      return 'data:' + type + ';base64,' + data.toString('base64')
    }
    const dest = path.join('dist', file)
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.writeFileSync(dest, data)
    return './' + file
  }
  const clips = Object.fromEntries(Object.entries(sources).map(([id, file]) => [id, media(file)]))
  const film = media('recap.mp4')
  return license + 'const clips=' + JSON.stringify(clips) + ', film=' + JSON.stringify(film) + ';\n' + js
}

// Pages loads media by relative URL, so the site can run under a project subdirectory.
const code = bundle(false)
fs.writeFileSync('dist/lesson.js', code)
fs.writeFileSync('dist/index.html', template.replace('<script>/*CODE*/</script>', '<script src="./lesson.js"></script>'))

// The standalone version contains the same lesson and can be opened via file://.
fs.mkdirSync('offline', { recursive: true })
const embedded = bundle(true).replace(/<\/script/gi, '<\\/script')
fs.writeFileSync('offline/鸡兔同笼.html', template.replace('/*CODE*/', () => embedded))
