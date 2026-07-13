from flask import Flask, request, jsonify
from flask_cors import CORS
import pandas as pd
import numpy as np
from io import StringIO
import json

app = Flask(__name__)
CORS(app)

@app.route('/api/analyze', methods=['POST'])
def analyze_data():
    try:
        data = request.json
        df = pd.DataFrame(data)
        
        # Basic statistics
        stats = {
            'rows': len(df),
            'columns': len(df.columns),
            'column_names': df.columns.tolist(),
            'dtypes': df.dtypes.astype(str).to_dict(),
            'numeric_stats': {},
            'categorical_stats': {}
        }
        
        # Numeric columns statistics
        numeric_cols = df.select_dtypes(include=[np.number]).columns
        for col in numeric_cols:
            stats['numeric_stats'][col] = {
                'mean': float(df[col].mean()),
                'median': float(df[col].median()),
                'std': float(df[col].std()),
                'min': float(df[col].min()),
                'max': float(df[col].max()),
                'count': int(df[col].count())
            }
        
        # Categorical columns statistics
        categorical_cols = df.select_dtypes(include=['object']).columns
        for col in categorical_cols:
            stats['categorical_stats'][col] = {
                'unique': int(df[col].nunique()),
                'top': df[col].mode()[0] if len(df[col].mode()) > 0 else None,
                'count': int(df[col].count())
            }
        
        return jsonify(stats)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/correlation', methods=['POST'])
def correlation():
    try:
        data = request.json
        df = pd.DataFrame(data)
        
        # Calculate correlation matrix for numeric columns
        numeric_df = df.select_dtypes(include=[np.number])
        if len(numeric_df.columns) < 2:
            return jsonify({'error': 'Need at least 2 numeric columns for correlation'}), 400
        
        corr_matrix = numeric_df.corr().round(3)
        return jsonify(corr_matrix.to_dict())
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/chart-data', methods=['POST'])
def chart_data():
    try:
        data = request.json
        chart_type = request.args.get('type', 'bar')
        x_col = request.args.get('x')
        y_col = request.args.get('y')
        
        df = pd.DataFrame(data)
        
        if x_col not in df.columns or y_col not in df.columns:
            return jsonify({'error': 'Invalid column names'}), 400
        
        chart_data = []
        if chart_type == 'bar':
            grouped = df.groupby(x_col)[y_col].sum().reset_index()
            chart_data = [{'x': str(row[x_col]), 'y': float(row[y_col])} for _, row in grouped.iterrows()]
        elif chart_type == 'line':
            chart_data = [{'x': str(row[x_col]), 'y': float(row[y_col])} for _, row in df.iterrows()]
        elif chart_type == 'scatter':
            chart_data = [{'x': float(row[x_col]), 'y': float(row[y_col])} for _, row in df.iterrows()]
        
        return jsonify(chart_data)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/api/sample-data', methods=['GET'])
def sample_data():
    try:
        # Generate sample dataset
        np.random.seed(42)
        data = {
            'Month': ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            'Sales': np.random.randint(1000, 5000, 12),
            'Expenses': np.random.randint(500, 3000, 12),
            'Profit': np.random.randint(-500, 2000, 12),
            'Customers': np.random.randint(50, 200, 12),
            'Category': np.random.choice(['Electronics', 'Clothing', 'Food', 'Books'], 12)
        }
        df = pd.DataFrame(data)
        return jsonify(df.to_dict(orient='records'))
    except Exception as e:
        return jsonify({'error': str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000)
