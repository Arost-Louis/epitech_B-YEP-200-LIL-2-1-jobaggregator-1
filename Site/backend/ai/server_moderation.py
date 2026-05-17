from flask import Flask, request, jsonify
from transformers import pipeline

app = Flask(__name__)

MODEL_NAME = "marianna13/multilingual-toxic-text-detection"

print(f"Mise en cache du SLM -> {MODEL_NAME}")
moderator = pipeline("text-classification", model=MODEL_NAME, tokenizer=MODEL_NAME)
print("Safe check UP")

@app.route('/check', methods=['POST'])
def check():
    print("Safe check request")
    data = request.get_json()
    text = data.get("text", "")
    
    if not text:
        return jsonify({"decision": 0, "score": 0})

    result = moderator(text)[0]
    
    label = str(result['label']).upper().strip() 
    score = float(result['score'])
    
    seuil_securite = 0.45
    decision = label_statut(label)
    print("Safe check raport send")
    return jsonify({
        "decision": decision, 
        "label": label,
        "score": score
    })


def label_statut(label):
    if label == 'LABEL_1':

        decision = 1
    else:

        decision = 0
        
    return decision

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5001)

