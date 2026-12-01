import os
import subprocess
import tempfile
from flask import Flask, request, render_template

app = Flask(__name__)
app.config['MAX_CONTENT_LENGTH'] = 50 * 1024 * 1024
PRINTER = os.getenv('PRINTER_NAME', 'Canon_TS3300')

@app.route('/', methods=['GET', 'POST'])
def index():
    message = ''
    if request.method == 'POST':
        file = request.files.get('file')
        if not file or file.stream.read(5) != b'%PDF-':
            return render_template('index.html', message='Select a valid PDF.'), 400
        file.stream.seek(0)
        try:
            copies = int(request.form.get('copies', '1'))
            paper = request.form.get('paper', 'A4')
            orientation = request.form.get('orientation', '3')
            colour = request.form.get('colour', 'color')
            if not 1 <= copies <= 20 or paper not in ('A4', 'Letter', 'A5') or orientation not in ('3', '4') or colour not in ('color', 'monochrome'):
                raise ValueError()
        except ValueError:
            return render_template('index.html', message='Invalid print settings.'), 400
        try:
            with tempfile.NamedTemporaryFile(suffix='.pdf') as temp:
                file.save(temp)
                temp.flush()
                result = subprocess.run(['lp', '-d', PRINTER, '-n', str(copies), '-o', f'media={paper}', '-o', f'orientation-requested={orientation}', '-o', f'print-color-mode={colour}', temp.name], capture_output=True, text=True, timeout=60)
            message = ('Job submitted: ' + result.stdout) if result.returncode == 0 else ('Printing failed: ' + result.stderr)
        except (OSError, subprocess.TimeoutExpired):
            message = 'Unable to submit job. Check CUPS before retrying.'
    return render_template('index.html', message=message)
