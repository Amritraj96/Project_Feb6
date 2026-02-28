import { useState } from 'react';
import './App.css';

function App() {
  // State Management
  const [pincode, setPincode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [postalData, setPostalData] = useState([]);
  const [apiMessage, setApiMessage] = useState('');
  const [filterText, setFilterText] = useState('');
  const [isFetched, setIsFetched] = useState(false);

  // Handle the API Fetching and Error Handling
  const handleLookup = async () => {
    // Reset errors
    setError('');

    // Validation: Exactly 6 digits
    if (!/^\d{6}$/.test(pincode)) {
      setError('Please enter a valid 6-digit Pincode.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
      const data = await response.json();
      const result = data[0];

      // API level error handling
      if (result.Status === 'Error') {
        throw new Error(result.Message || 'Invalid Pincode or no data found.');
      }

      // Success
      setPostalData(result.PostOffice || []);
      setApiMessage(result.Message);
      setIsFetched(true);
      
    } catch (err) {
      setError(err.message || 'An error occurred while fetching data.');
    } finally {
      setIsLoading(false);
    }
  };

  // Dynamic Filter functionality
  const filteredData = postalData.filter((office) =>
    office.Name.toLowerCase().includes(filterText.toLowerCase())
  );

  return (
    <div className="container">
      {/* INITIAL VIEW: Shows until data is successfully fetched */}
      {!isFetched ? (
        <div className="search-view">
          <h2>Enter Pincode</h2>
          <div className="input-group">
            <input
              type="text"
              placeholder="Pincode"
              maxLength="6"
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
            />
          </div>
          <button onClick={handleLookup} disabled={isLoading}>
            Lookup
          </button>
          
          {/* Loader */}
          {isLoading && <div className="loader"></div>}
          
          {/* Error Message */}
          {error && <div className="error-message">{error}</div>}
        </div>
      ) : (
        /* RESULTS VIEW: Shows after successful fetch */
        <div className="results-view">
          <div className="summary">
            <p><strong>Pincode:</strong> {pincode}</p>
            <p><strong>Message:</strong> {apiMessage}</p>
          </div>

          <div className="input-group">
            <input
              type="text"
              className="filter-input"
              placeholder="🔍 Filter"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
            />
          </div>

          {/* Render Cards or Empty State */}
          {filteredData.length > 0 ? (
            <div className="cards-grid">
              {filteredData.map((office, index) => (
                <div className="card" key={index}>
                  <p><strong>Name:</strong> {office.Name}</p>
                  <p><strong>Branch Type:</strong> {office.BranchType}</p>
                  <p><strong>Delivery Status:</strong> {office.DeliveryStatus}</p>
                  <p><strong>District:</strong> {office.District}</p>
                  <p><strong>Division:</strong> {office.Division}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="no-data-msg">
              Couldn’t find the postal data you’re looking for…
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default App;