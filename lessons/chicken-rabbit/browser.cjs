const { chromium } = require('playwright')
module.exports = () => chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: process.platform === 'darwin'
    ? ['--enable-unsafe-swiftshader', '--enable-gpu', '--use-angle=metal']
    : ['--enable-unsafe-swiftshader']
})
