import pandas as pd
import numpy as np
import os
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.neighbors import KNeighborsClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import subprocess
from dotenv import load_dotenv

# Load environment variables (KAGGLE_USERNAME & KAGGLE_KEY)
load_dotenv()

def load_data():
    # Menggunakan slug dataset yang diminta pengguna (Heart Disease UCI)
    dataset_slug = "mragpavank/heart-disease-uci"
    data_dir = "data"
    csv_file_path = os.path.join(data_dir, "heart.csv")

    if not os.path.exists(data_dir):
        os.makedirs(data_dir)

    # Coba memuat dari lokal jika sudah ada (sebagai cache)
    if os.path.exists(csv_file_path):
        try:
            df = pd.read_csv(csv_file_path)
            return df, "Berhasil memuat dataset dari lokal (cache)."
        except Exception as e:
            return None, f"Gagal membaca file CSV lokal: {e}"

    # Jika tidak ada di lokal, coba unduh menggunakan Kaggle API
    try:
        # Gunakan subprocess dengan shell=True untuk kompatibilitas Windows
        result = subprocess.run(
            ["kaggle", "datasets", "download", "-d", dataset_slug, "-p", data_dir, "--unzip"],
            capture_output=True, text=True, shell=True
        )
        if result.returncode == 0 and os.path.exists(csv_file_path):
            df = pd.read_csv(csv_file_path)
            return df, "Berhasil mengunduh dan memuat dataset dari Kaggle."
        else:
            print(f"Kaggle API gagal: {result.stderr}. Menggunakan fallback URL.")
    except Exception as e:
        print(f"Kaggle API gagal: {e}. Menggunakan fallback URL.")

    # FALLBACK: Unduh langsung dari public CSV URL jika Kaggle gagal
    try:
        fallback_url = "https://raw.githubusercontent.com/kb22/Heart-Disease-Prediction/master/dataset.csv"
        import urllib.request
        urllib.request.urlretrieve(fallback_url, csv_file_path)
        df = pd.read_csv(csv_file_path)
        return df, "Berhasil mengunduh dataset dari Fallback URL."
    except Exception as e2:
        return None, f"Semua metode unduhan gagal. Kaggle dan Fallback URL Error: {e2}"

def preprocess_data(df):
    # Pembersihan data sederhana (drop missing values & duplikat)
    df = df.dropna()
    df = df.drop_duplicates()
    
    # Pisahkan fitur dan target
    X = df.drop(columns=['target'])
    y = df['target']
    
    return X, y

def train_knn(X, y, k=5):
    # Split data (80:20)
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    # Normalisasi (StandardScaler)
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)
    
    # Inisialisasi model KNN
    knn = KNeighborsClassifier(n_neighbors=k)
    knn.fit(X_train_scaled, y_train)
    
    # Prediksi untuk evaluasi
    y_pred = knn.predict(X_test_scaled)
    
    # Metrik Evaluasi
    metrics = {
        "accuracy": accuracy_score(y_test, y_pred),
        "precision": precision_score(y_test, y_pred, zero_division=0),
        "recall": recall_score(y_test, y_pred, zero_division=0),
        "f1": f1_score(y_test, y_pred, zero_division=0),
        "confusion_matrix": confusion_matrix(y_test, y_pred)
    }
    
    return knn, scaler, X_train_scaled, y_train, metrics

def predict_new_data(knn_model, scaler, X_train_scaled, y_train, new_data_dict, k):
    # Konversi input ke DataFrame
    new_data_df = pd.DataFrame([new_data_dict])
    
    # Normalisasi input baru
    new_data_scaled = scaler.transform(new_data_df)
    
    # Dapatkan probabilitas / prediksi
    pred_class = knn_model.predict(new_data_scaled)[0]
    
    # Dapatkan tetangga terdekat (distances, indices)
    distances, indices = knn_model.kneighbors(new_data_scaled, n_neighbors=k)
    
    # Rangkum detail tetangga
    neighbors_detail = []
    for i in range(len(indices[0])):
        idx = indices[0][i]
        dist = distances[0][i]
        neighbor_class = y_train.iloc[idx]
        neighbors_detail.append({
            "neighbor_index": idx,
            "distance": dist,
            "class": neighbor_class
        })
        
    return {
        "predicted_class": pred_class,
        "new_data_scaled": new_data_scaled[0],
        "neighbors_detail": neighbors_detail
    }
