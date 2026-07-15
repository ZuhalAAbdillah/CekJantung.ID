from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import pandas as pd
import model

app = Flask(__name__)
CORS(app)

# Global variables for model and scaler
knn_model = None
scaler = None
X_train_scaled = None
y_train = None
metrics_global = None
feature_columns = None

def init_model():
    global knn_model, scaler, X_train_scaled, y_train, metrics_global, feature_columns
    df_raw, load_msg = model.load_data()
    if df_raw is not None:
        X, y = model.preprocess_data(df_raw)
        feature_columns = X.columns.tolist()
        knn_model, scaler, X_train_scaled, y_train, metrics_global = model.train_knn(X, y, k=10)
        print(f"Model initialized successfully. {load_msg}")
    else:
        print(f"Failed to initialize model: {load_msg}")

# Initialize model on startup
init_model()

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/history')
def history():
    return render_template('history.html')

@app.route('/detail')
def detail():
    return render_template('detail.html')

@app.route('/insights')
def insights():
    return render_template('insights.html')

@app.route('/guide')
def guide():
    return render_template('guide.html')

@app.route('/api/predict', methods=['POST'])
def predict():
    if knn_model is None:
        return jsonify({"error": "Model is not initialized. Check data availability."}), 500
        
    try:
        data = request.json
        k_value = 10
        
        # Build user input dict safely
        user_input_dict = {
            'age': float(data.get('age', 50)),
            'sex': int(data.get('sex', 1)),
            'cp': int(data.get('cp', 0)),
            'trestbps': float(data.get('trestbps', 120)),
            'chol': float(data.get('chol', 200)),
            'fbs': int(data.get('fbs', 0)),
            'restecg': int(data.get('restecg', 0)),
            'thalach': float(data.get('thalach', 150)),
            'exang': int(data.get('exang', 0)),
            'oldpeak': float(data.get('oldpeak', 1.0)),
            'slope': int(data.get('slope', 0)),
            'ca': int(data.get('ca', 0)),
            'thal': int(data.get('thal', 1))
        }
        
        prediction_result = model.predict_new_data(
            knn_model, scaler, X_train_scaled, y_train, user_input_dict, k_value
        )
        
        # Prepare response
        predicted_class = int(prediction_result['predicted_class'])
        scaled_features = {col: float(val) for col, val in zip(feature_columns, prediction_result['new_data_scaled'])}
        
        neighbors_detail = []
        for n in prediction_result['neighbors_detail']:
            neighbors_detail.append({
                "neighbor_index": int(n['neighbor_index']),
                "distance": float(n['distance']),
                "class": int(n['class']),
                "interpretation": "Beresiko" if int(n['class']) == 1 else "Aman"
            })
            
        aman_votes = sum(1 for n in neighbors_detail if n['class'] == 0)
        resiko_votes = sum(1 for n in neighbors_detail if n['class'] == 1)
        
        # Hitung probabilitas/persentase prediksi berdasarkan K yang dipilih (tidak fix)
        k_value_int = int(k_value)
        if predicted_class == 1:
            confidence = (resiko_votes / k_value_int) * 100
        else:
            confidence = (aman_votes / k_value_int) * 100
            
        return jsonify({
            "status": "success",
            "prediction": {
                "class": predicted_class,
                "label": "Beresiko" if predicted_class == 1 else "Aman",
                "accuracy": round(confidence, 2)
            },
            "user_input": user_input_dict,
            "scaled_input": scaled_features,
            "knn_details": {
                "k_value": k_value_int,
                "neighbors": neighbors_detail,
                "votes": {
                    "aman": aman_votes,
                    "beresiko": resiko_votes
                }
            }
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == '__main__':
    app.run(debug=True, port=5000)
