# Data Analytics Dashboard

A complete data science project with an interactive web interface for data analysis and visualization.

## Features

- **Data Upload**: Upload JSON datasets for analysis
- **Statistical Analysis**: Automatic calculation of mean, median, standard deviation, min/max
- **Data Visualization**: Interactive bar charts, line charts, and scatter plots
- **Correlation Matrix**: View correlations between numeric columns
- **Sample Data**: Built-in sample dataset for testing
- **Modern UI**: Beautiful dark theme with glassmorphism design

## Tech Stack

### Backend
- Python 3.x
- Flask (Web Framework)
- Pandas (Data Analysis)
- NumPy (Numerical Computing)
- Scikit-learn (Machine Learning utilities)

### Frontend
- React 18
- TailwindCSS (Styling)
- Lucide React (Icons)
- Axios (HTTP Client)

## Installation

### Backend Setup

1. Navigate to the project directory:
```bash
cd data-analytics-dashboard
```

2. Install Python dependencies:
```bash
pip install -r requirements.txt
```

3. Start the Flask backend:
```bash
python backend/app.py
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install Node.js dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Usage

1. Open your browser and navigate to `http://localhost:3000`
2. Click "Load Sample Data" to see the dashboard with sample data
3. Or upload your own JSON file using the "Upload JSON" button
4. Explore different tabs:
   - **Overview**: View data preview
   - **Charts**: Create interactive visualizations
   - **Statistics**: View detailed statistics for numeric columns
   - **Correlation**: View correlation matrix between numeric columns

## JSON Data Format

Upload JSON files in the following format (array of objects):

```json
[
  {
    "Month": "Jan",
    "Sales": 4500,
    "Expenses": 2000,
    "Profit": 2500,
    "Customers": 150,
    "Category": "Electronics"
  },
  ...
]
```

## Project Structure

```
data-analytics-dashboard/
├── backend/
│   └── app.py              # Flask API server
├── frontend/
│   ├── public/
│   │   └── index.html      # HTML template
│   ├── src/
│   │   ├── App.js          # Main React component
│   │   ├── App.css         # Component styles
│   │   ├── index.js        # React entry point
│   │   └── index.css       # Global styles
│   ├── package.json        # Node.js dependencies
│   └── tailwind.config.js  # TailwindCSS configuration
├── requirements.txt        # Python dependencies
└── README.md              # This file
```

## API Endpoints

- `POST /api/analyze` - Analyze dataset and return statistics
- `POST /api/correlation` - Calculate correlation matrix
- `POST /api/chart-data` - Generate data for charts
- `GET /api/sample-data` - Get sample dataset

## Development

The project is set up for development with hot-reloading enabled for both frontend and backend.
"# data-analytics-dashboard" 
