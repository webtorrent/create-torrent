import parseTorrent from 'parse-torrent'
import path from 'path'
import test from 'tape'
import createTorrent from '../index.js'

test('implicit torrent name and file name', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')

  createTorrent(buf1, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.ok(parsedTorrent.name.includes('Unnamed Torrent'))

    t.equal(parsedTorrent.files.length, 1)
    t.ok(parsedTorrent.files[0].name.includes('Unnamed Torrent'))
    t.ok(parsedTorrent.files[0].path.includes('Unnamed Torrent'))
  })
})

test('implicit file name from torrent name', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')

  createTorrent(buf1, { name: 'My Cool File' }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 1)
    t.equal(parsedTorrent.files[0].name, 'My Cool File')
    t.equal(parsedTorrent.files[0].path, 'My Cool File')
  })
})

test('implicit torrent name from file name', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool File'

  createTorrent(buf1, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 1)
    t.equal(parsedTorrent.files[0].name, 'My Cool File')
    t.equal(parsedTorrent.files[0].path, 'My Cool File')
  })
})

test('implicit file names from torrent name', t => {
  t.plan(7)

  const buf1 = Buffer.from('buf1')
  const buf2 = Buffer.from('buf2')

  createTorrent([buf1, buf2], { name: 'My Cool File' }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 2)

    t.ok(parsedTorrent.files[0].name.includes('Unknown File'))
    t.ok(parsedTorrent.files[0].path.includes('Unknown File'))

    t.ok(parsedTorrent.files[1].name.includes('Unknown File'))
    t.ok(parsedTorrent.files[1].path.includes('Unknown File'))
  })
})

test('set file name with `name` property', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool File'

  createTorrent(buf1, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 1)
    t.equal(parsedTorrent.files[0].name, 'My Cool File')
    t.equal(parsedTorrent.files[0].path, 'My Cool File')
  })
})

test('set file names with `name` property', t => {
  t.plan(7)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool File 1'

  const buf2 = Buffer.from('buf2')
  buf2.name = 'My Cool File 2'

  createTorrent([buf1, buf2], { name: 'My Cool Torrent' }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool Torrent')

    t.equal(parsedTorrent.files.length, 2)

    t.equal(parsedTorrent.files[0].name, 'My Cool File 1')
    t.equal(parsedTorrent.files[0].path, path.join('My Cool Torrent', 'My Cool File 1'))

    t.equal(parsedTorrent.files[1].name, 'My Cool File 2')
    t.equal(parsedTorrent.files[1].path, path.join('My Cool Torrent', 'My Cool File 2'))
  })
})

test('set file name with `fullPath` property', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')
  buf1.fullPath = 'My Cool File'

  createTorrent(buf1, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 1)
    t.equal(parsedTorrent.files[0].name, 'My Cool File')
    t.equal(parsedTorrent.files[0].path, 'My Cool File')
  })
})

test('set file names with `fullPath` property', t => {
  t.plan(7)

  const buf1 = Buffer.from('buf1')
  buf1.fullPath = 'My Cool File 1'

  const buf2 = Buffer.from('buf2')
  buf2.fullPath = 'My Cool File 2'

  createTorrent([buf1, buf2], { name: 'My Cool Torrent' }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool Torrent')

    t.equal(parsedTorrent.files.length, 2)

    t.equal(parsedTorrent.files[0].name, 'My Cool File 1')
    t.equal(parsedTorrent.files[0].path, path.join('My Cool Torrent', 'My Cool File 1'))

    t.equal(parsedTorrent.files[1].name, 'My Cool File 2')
    t.equal(parsedTorrent.files[1].path, path.join('My Cool Torrent', 'My Cool File 2'))
  })
})

test('reject duplicate file names before hashing', t => {
  t.plan(3)

  const buf1 = Buffer.from('buf1')
  const buf2 = Buffer.from('buf2')
  buf1.name = buf2.name = 'file.txt'

  let hashed = false
  createTorrent([buf1, buf2], { onProgress: () => { hashed = true } }, (err, torrent) => {
    t.ok(err instanceof Error)
    t.equal(torrent, undefined)
    t.notOk(hashed)
  })
})

test('reject duplicate paths after removing the leading slash and common folder', t => {
  t.plan(2)

  const buf1 = Buffer.from('buf1')
  const buf2 = Buffer.from('buf2')
  buf1.fullPath = '/root/docs/file.txt'
  buf2.fullPath = 'root/docs/file.txt'

  createTorrent([buf1, buf2], (err, torrent) => {
    t.equal(err && err.message, 'Duplicate file path: docs/file.txt')
    t.equal(torrent, undefined)
  })
})

test('allow the same file name in different folders', t => {
  t.plan(1)

  const buf1 = Buffer.from('buf1')
  const buf2 = Buffer.from('buf2')
  buf1.name = buf2.name = 'file.txt'
  buf1.fullPath = '/root/a/file.txt'
  buf2.fullPath = '/root/b/file.txt'

  createTorrent([buf1, buf2], async (err, torrent) => {
    if (err) return t.fail(err)
    const parsedTorrent = await parseTorrent(torrent)
    t.deepEqual(parsedTorrent.files.map(file => file.path), [
      path.join('root', 'a', 'file.txt'),
      path.join('root', 'b', 'file.txt')
    ])
  })
})

test('implicit torrent name from file name with slashes in it', t => {
  t.plan(5)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool Folder/My Cool File'

  createTorrent(buf1, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool File')

    t.equal(parsedTorrent.files.length, 1)
    t.equal(parsedTorrent.files[0].name, 'My Cool File')
    t.equal(parsedTorrent.files[0].path, 'My Cool File')
  })
})

test('implicit torrent name from file names with slashes in them', t => {
  t.plan(7)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool Folder/My Cool File 1'

  const buf2 = Buffer.from('buf2')
  buf2.name = 'My Cool Folder/My Cool File 2'

  createTorrent([buf1, buf2], async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool Folder')

    t.equal(parsedTorrent.files.length, 2)

    t.equal(parsedTorrent.files[0].name, 'My Cool File 1')
    t.equal(parsedTorrent.files[0].path, path.join('My Cool Folder', 'My Cool File 1'))

    t.equal(parsedTorrent.files[1].name, 'My Cool File 2')
    t.equal(parsedTorrent.files[1].path, path.join('My Cool Folder', 'My Cool File 2'))
  })
})

test('verify torrent length with maxPieceLength set', t => {
  t.plan(8)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool Folder/My Cool File 1'

  const buf2 = Buffer.from('buf2')
  buf2.name = 'My Cool Folder/My Cool File 2'

  createTorrent([buf1, buf2], { maxPieceLength: 10 }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool Folder')

    t.equal(parsedTorrent.files.length, 2)

    t.equal(parsedTorrent.files[0].name, 'My Cool File 1')
    t.equal(parsedTorrent.files[0].path, path.join('My Cool Folder', 'My Cool File 1'))

    t.equal(parsedTorrent.files[1].name, 'My Cool File 2')
    t.equal(parsedTorrent.files[1].path, path.join('My Cool Folder', 'My Cool File 2'))

    t.equal(parsedTorrent.pieceLength, 10)
  })
})

test('verify maxPieceLength is ignored when pieceLength is manually set', t => {
  t.plan(8)

  const buf1 = Buffer.from('buf1')
  buf1.name = 'My Cool Folder/My Cool File 1'

  const buf2 = Buffer.from('buf2')
  buf2.name = 'My Cool Folder/My Cool File 2'

  createTorrent([buf1, buf2], { pieceLength: 1024, maxPieceLength: 10 }, async (err, torrent) => {
    t.error(err)
    const parsedTorrent = await parseTorrent(torrent)

    t.equal(parsedTorrent.name, 'My Cool Folder')

    t.equal(parsedTorrent.files.length, 2)

    t.equal(parsedTorrent.files[0].name, 'My Cool File 1')
    t.equal(parsedTorrent.files[0].path, path.join('My Cool Folder', 'My Cool File 1'))

    t.equal(parsedTorrent.files[1].name, 'My Cool File 2')
    t.equal(parsedTorrent.files[1].path, path.join('My Cool Folder', 'My Cool File 2'))

    t.equal(parsedTorrent.pieceLength, 1024)
  })
})
