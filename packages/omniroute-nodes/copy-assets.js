const fs = require('fs')
const path = require('path')

function ensureDir(dir) {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
}

function copyFiles(srcDir, destDir) {
    ensureDir(destDir)
    const entries = fs.readdirSync(srcDir, { withFileTypes: true })
    for (const entry of entries) {
        const srcPath = path.join(srcDir, entry.name)
        const destPath = path.join(destDir, entry.name)
        if (entry.isDirectory()) {
            copyFiles(srcPath, destPath)
        } else if (entry.isFile() && /\.(png|svg|jpg|jpeg)$/i.test(entry.name)) {
            fs.copyFileSync(srcPath, destPath)
        }
    }
}

function copyOmniRouteIconToNewNodes() {
    const iconSrc = path.join(__dirname, 'assets', 'omniroute.png')
    const nodesDest = path.join(__dirname, 'dist', 'src', 'nodes')
    if (!fs.existsSync(iconSrc) || !fs.existsSync(nodesDest)) return

    for (const entry of fs.readdirSync(nodesDest, { withFileTypes: true })) {
        if (!entry.isDirectory()) continue
        fs.copyFileSync(iconSrc, path.join(nodesDest, entry.name, 'omniroute.png'))
    }
}

const srcNodesSrc = path.join(__dirname, 'src', 'nodes')
const srcNodesDest = path.join(__dirname, 'dist', 'src', 'nodes')
if (fs.existsSync(srcNodesSrc)) copyFiles(srcNodesSrc, srcNodesDest)

const credsSrc = path.join(__dirname, 'credentials')
const credsDest = path.join(__dirname, 'dist', 'credentials')
if (fs.existsSync(credsSrc)) copyFiles(credsSrc, credsDest)

copyOmniRouteIconToNewNodes()

console.log('Custom nodes assets copied successfully.')
