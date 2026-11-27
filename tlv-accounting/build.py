#!/usr/bin/env python3
"""Inline src/*.css and src/*.js into a single standalone index.html."""
import pathlib
root = pathlib.Path(__file__).parent
src = root / 'src'
tpl = (src / 'template.html').read_text()
css = (src / 'styles.css').read_text()
js = '\n'.join((src / f).read_text() for f in ['sheet.js', 'data.js', 'tasks.js', 'sage.js', 'drills.js', 'revision.js', 'app.js'])
out = tpl.replace('/*STYLES*/', css).replace('/*SCRIPTS*/', js.replace('</script', '<\\/script'))
(root / 'index.html').write_text(out)
print('index.html', len(out) // 1024, 'KB')
