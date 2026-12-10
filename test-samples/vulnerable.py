import os
import pickle
import subprocess
import hashlib
from flask import Flask, request, render_template_string

app = Flask(__name__)

# Hardcoded credentials
DB_PASSWORD = "SuperSecret123"
API_KEY = "sk-live-1234567890abcdef"

@app.route("/user")
def get_user():
    name = request.args.get("name")
    # SQL injection: string concatenation
    query = "SELECT * FROM users WHERE name = '" + name + "'"
    cursor.execute(query)
    return "ok"

@app.route("/ping")
def ping():
    host = request.args.get("host")
    # Command injection
    os.system("ping -c 1 " + host)
    subprocess.call("nslookup " + host, shell=True)
    return "ok"

@app.route("/calc")
def calc():
    expr = request.args.get("expr")
    # Dangerous function: eval
    return str(eval(expr))

@app.route("/hello")
def hello():
    name = request.args.get("name")
    # XSS: user input rendered as HTML
    return render_template_string("<h1>Hello " + name + "</h1>")

@app.route("/load", methods=["POST"])
def load():
    # Insecure deserialization
    return str(pickle.loads(request.data))

def hash_password(p):
    # Weak hashing
    return hashlib.md5(p.encode()).hexdigest()

@app.route("/file")
def read_file():
    # Path traversal
    return open("/var/data/" + request.args.get("f")).read()

if __name__ == "__main__":
    # Debug mode enabled
    app.run(debug=True)
    
# Insecure Randomness
token = random.randint(0, 999999)