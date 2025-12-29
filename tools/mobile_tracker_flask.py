from flask import Flask, request, jsonify, render_template_string
import requests
import urllib.parse

app = Flask(__name__)

HTML = """
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Mobile - Secure UI</title>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;800&display=swap" rel="stylesheet">
  <style>
    :root{--bg:#0b1020;--card:#0f1724;--accent1:#8b5cf6;--accent2:#6d28d9;--muted:rgba(255,255,255,0.6)}
    *{box-sizing:border-box;font-family:Inter,system-ui,-apple-system,'Segoe UI',Roboto,Arial}
    body{margin:0;min-height:100vh;background:linear-gradient(180deg,#071029 0%,#081223 100%);color:#fff;padding:28px}
    .wrap{max-width:1200px;margin:0 auto;display:grid;grid-template-columns:1fr 360px;gap:20px}
    .panel{background:linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01));padding:22px;border-radius:14px;border:1px solid rgba(255,255,255,0.02)}
    .header{display:flex;gap:14px;align-items:center}
    .brand{width:64px;height:64px;border-radius:14px;background:linear-gradient(135deg,var(--accent1),var(--accent2));display:flex;align-items:center;justify-content:center;font-weight:800}
    .brand span{font-size:28px}
    h1{margin:0;font-size:26px}
    .subtitle{opacity:0.8;margin-top:6px;font-size:13px}

    /* Operation selector */
    .ops{display:flex;gap:14px;margin-top:18px}
    .op{flex:1;padding:18px;border-radius:10px;border:1px solid rgba(255,255,255,0.04);text-align:center;cursor:pointer}
    .op.active{background:linear-gradient(90deg,var(--accent1),var(--accent2));color:#fff}
    .op .icon{font-size:22px;display:block;margin-bottom:8px}

    /* big drop area */
    .drop{margin-top:18px;border:2px dashed rgba(255,255,255,0.08);border-radius:12px;padding:42px;display:flex;align-items:center;justify-content:center;flex-direction:column;min-height:220px}
    .drop .up{font-size:44px;color:var(--accent1);margin-bottom:12px}
    .drop .hint{font-weight:700;margin-bottom:6px}
    .drop .sub{opacity:0.7;font-size:13px}

    /* right column boxes */
    .side-box{background:linear-gradient(180deg,rgba(255,255,255,0.02),rgba(255,255,255,0.01));border-radius:10px;padding:14px;border:1px solid rgba(255,255,255,0.03);margin-bottom:16px}
    .side-box h3{margin:0 0 8px 0}
    .important{border-left:4px solid #d97706;padding-left:10px}

    /* small utilities */
    .track-row{display:flex;gap:12px;margin-top:12px}
    .number-input{flex:1;padding:12px;border-radius:10px;border:1px solid rgba(255,255,255,0.04);background:transparent;color:#fff}
    .track-btn{padding:12px 16px;border-radius:10px;border:none;background:linear-gradient(90deg,var(--accent1),var(--accent2));color:#fff;font-weight:700;cursor:pointer}
    .msg{display:none;margin-top:12px;padding:10px;border-radius:8px;background:#b91c1c;color:#fff}
    pre.info{display:none;background:rgba(255,255,255,0.03);padding:12px;border-radius:10px;margin-top:12px;color:#fff}
  </style>
</head>
<body>
  <div class="wrap">
    <div>
      <div class="panel">
        <div class="header">
          <div class="brand"><span>🔒</span></div>
          <div>
            <h1>Mobile Lookup</h1>
            <div class="subtitle">Lookup basic public details for a mobile number</div>
          </div>
        </div>

        <div class="ops" role="tablist">
          <div class="op active" id="op-encrypt"><div class="icon">🔐</div>Encrypt File</div>
          <div class="op" id="op-decrypt"><div class="icon">🔓</div>Decrypt File</div>
        </div>

        <div class="drop" id="dropArea">
          <div class="up">⬆️</div>
          <div class="hint">Click to upload file</div>
          <div class="sub">or drag and drop</div>

          <div class="track-row" style="width:80%;margin-top:18px">
            <input id="number" class="number-input" placeholder="Enter 10 digit mobile number (e.g. 9876543210)" />
            <button id="trackBtn" class="track-btn">Track</button>
          </div>

          <div id="error" class="msg"></div>
        </div>

        <pre id="info" class="info"></pre>
      </div>
    </div>

    <div>
      <div class="side-box">
        <h3>How It Works</h3>
        <div style="margin-top:8px">
          <div style="font-weight:700;color:var(--accent1)">🔒 Lookup:</div>
          <div style="opacity:0.85;margin-top:6px">Fetches public/mobile metadata using a remote lookup API.</div>
        </div>
        <div style="margin-top:10px">
          <div style="font-weight:700;color:#f59e0b">🔑 Key Storage:</div>
          <div style="opacity:0.85;margin-top:6px">Responses are shown for demo; do not store sensitive data here.</div>
        </div>
      </div>

      <div class="side-box important">
        <h3>Important</h3>
        <ul style="margin:8px 0 0 16px">
          <li style="margin-bottom:6px">Save responses securely</li>
          <li style="margin-bottom:6px">Never use data for unlawful purposes</li>
          <li style="margin-bottom:6px">Validate numbers before lookup</li>
        </ul>
      </div>
    </div>
  </div>

  <script>
    function showError(msg){let e=document.getElementById('error');e.innerText=msg;e.style.display='block'}
    function hideError(){document.getElementById('error').style.display='none'}
    function showInfo(obj){let p=document.getElementById('info');p.style.display='block';p.innerText=JSON.stringify(obj,null,2)}

    async function track(){
      hideError(); document.getElementById('info').style.display='none';
      let num = document.getElementById('number').value.trim();
      if(!/^[0-9]{10}$/.test(num)){
        showError('Invalid mobile number. Use 10 digits.');
        return;
      }

      try{
        const resp = await fetch('/track?num=' + encodeURIComponent(num));
        const data = await resp.json();
        if(data.error){ showError(data.error); return; }
        showInfo(data);
      }catch(err){ showError('Server error'); }
    }

    document.getElementById('trackBtn').addEventListener('click', track);
    document.getElementById('number').addEventListener('keypress', function(e){ if(e.key === 'Enter') track(); });

    // make large drop area clickable to focus input
    document.getElementById('dropArea').addEventListener('click', function(e){ document.getElementById('number').focus(); });

    // simple drag-drop for plain text
    document.getElementById('dropArea').addEventListener('drop', function(e){ e.preventDefault();
      const t = e.dataTransfer.getData('text'); if(t){ document.getElementById('number').value = t.trim(); }
    });
    document.getElementById('dropArea').addEventListener('dragover', function(e){ e.preventDefault(); });
  </script>
</body>
</html>
"""

@app.route("/")
def home():
    return render_template_string(HTML)

@app.route("/track")
def track():
    num = request.args.get("num")

    if not num or not num.isdigit() or len(num) != 10:
        return jsonify({"error": "Invalid mobile number"})

    try:
      # Use the provided zionix endpoint for mobile lookup
      # Example: https://zionix.rf.gd/land.php?type=mobile&term=8539826023
      url = f"https://zionix.rf.gd/land.php?type=mobile&term={num}"
      headers = {"User-Agent": "Mozilla/5.0"}

      r = requests.get(url, headers=headers, timeout=15)
      r.raise_for_status()

      # Some endpoints return JSON, others return HTML/text. Try JSON first.
      data = None
      try:
        data = r.json()
      except Exception:
        # fallback to raw text
        text = r.text
        # provide minimal normalization: put raw response into `raw` key
        normalized = {
          'mobile': num,
          'name': None,
          'alt_mobile': [],
          'address': None,
          'carrier': None,
          'circle': None,
          'id_number': None,
          'raw': text
        }
        return jsonify(normalized)

      # If API returns a list, take first record
      if isinstance(data, list) and len(data) > 0:
        data = data[0]

      normalized = {
        'mobile': (data.get('mobile') if isinstance(data, dict) else None) or data.get('phone') if isinstance(data, dict) else num,
        'name': data.get('name') if isinstance(data, dict) else None,
        'alt_mobile': data.get('alt_mobile') if isinstance(data, dict) else [],
        'address': data.get('address') if isinstance(data, dict) else None,
        'carrier': data.get('carrier') if isinstance(data, dict) else None,
        'circle': data.get('circle') if isinstance(data, dict) else None,
        'id_number': data.get('id') if isinstance(data, dict) else None,
        'raw': data
      }

      return jsonify(normalized)

    except Exception as e:
      return jsonify({"error": str(e)})


if __name__ == "__main__":
    print("🚀 Server running at http://127.0.0.1:5050")
    app.run(host="127.0.0.1", port=5050, debug=False)
