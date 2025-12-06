import { useEffect, useMemo, useState } from "react";
import AdminSidebar from "../components/AdminSidebar";
import { useElections } from "../context/ElectionContext";
import { useToast } from "../context/ToastContext";
import { fetchResults } from "../services/electionService";
import { publishResults, unpublishResults } from "../services/adminService";
import { getImageUrl } from "../utils/imageUrl";

const AdminResults = () => {
  const { elections, activeElectionId, selectElection, reloadElections: reloadElectionsFromContext } =
    useElections();

  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const { showSuccess, showError } = useToast();
  const [electionStatusMap, setElectionStatusMap] = useState({});

  const loadResults = async (electionId) => {
    if (!electionId) {
      setResults([]);
      return;
    }
    try {
      setLoading(true);
      const data = await fetchResults(electionId);
      setResults(data);
    } catch (error) {
      console.error("Failed to load results:", error);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  const loadAllElectionStatuses = async () => {
    try {
      const statusMap = {};
      for (const election of elections) {
        statusMap[election._id] = election.resultsPublished || false;
      }
      setElectionStatusMap(statusMap);
    } catch (error) {
      console.error("Failed to load election statuses:", error);
    }
  };

  useEffect(() => {
    loadAllElectionStatuses();
  }, [elections]);

  useEffect(() => {
    if (activeElectionId) {
      loadResults(activeElectionId);
    }
  }, [activeElectionId]);

  const handlePublishResults = async (electionId) => {
    try {
      await publishResults(electionId);
      showSuccess("Results published successfully");
      await reloadElectionsFromContext();
      await loadAllElectionStatuses();
    } catch (error) {
      console.error("Failed to publish results:", error);
      showError(
        error.response?.data?.message || "Failed to publish results"
      );
    }
  };

  const handleUnpublishResults = async (electionId) => {
    try {
      await unpublishResults(electionId);
      showSuccess("Results unpublished successfully");
      await reloadElectionsFromContext();
      await loadAllElectionStatuses();
    } catch (error) {
      console.error("Failed to unpublish results:", error);
      showError(
        error.response?.data?.message || "Failed to unpublish results"
      );
    }
  };

  const groupedResults = useMemo(() => {
    const grouped = {};
    results.forEach((result) => {
      const postName = result.postName;
      if (!grouped[postName]) {
        grouped[postName] = [];
      }
      grouped[postName].push(result);
    });
    // Sort each group by votes descending
    Object.keys(grouped).forEach((postName) => {
      grouped[postName].sort((a, b) => b.votes - a.votes);
    });
    return grouped;
  }, [results]);

  const selectedElection = elections.find((e) => e._id === activeElectionId);
  const isResultsPublished = selectedElection?.resultsPublished || false;

  const sidebarSections = useMemo(
    () => [
      { label: "Back to Dashboard", path: "/admin" },
      { label: "Gallery", path: "/admin/gallery" },
      { label: "Manage Students", path: "/admin/students" },
      { label: "Manage Candidates", path: "/admin/candidates" },
    ],
    []
  );

  return (
    <section className="page admin-grid">
      <AdminSidebar sections={sidebarSections} />
      <div className="page">
        <div className="page__header">
          <h2>Results Management</h2>
          <p>View election results and manage publication status</p>
        </div>


        <section className="card">
          <h3>Select Election</h3>
          <div className="select-group">
            <label htmlFor="election-select">Election</label>
            <select
              id="election-select"
              value={activeElectionId || ""}
              onChange={(e) => selectElection(e.target.value)}
              style={{ width: "100%", padding: "0.5rem" }}
            >
              <option value="">Select an election</option>
              {elections.map((election) => (
                <option key={election._id} value={election._id}>
                  {election.name}
                  {electionStatusMap[election._id] ? " (Published)" : " (Unpublished)"}
                </option>
              ))}
            </select>
          </div>
        </section>

        {selectedElection && (
          <section className="card">
            <div className="page__header" style={{ marginBottom: "1rem" }}>
              <div>
                <h3>{selectedElection.name}</h3>
                <p>{selectedElection.description}</p>
                <small>
                  {new Date(selectedElection.startDate).toLocaleString()} -{" "}
                  {new Date(selectedElection.endDate).toLocaleString()}
                </small>
              </div>
              <div className="hero__cta">
                {isResultsPublished ? (
                  <button
                    className="btn secondary"
                    onClick={() => handleUnpublishResults(selectedElection._id)}
                  >
                    Unpublish Results
                  </button>
                ) : (
                  <button
                    className="btn"
                    onClick={() => handlePublishResults(selectedElection._id)}
                  >
                    Publish Results
                  </button>
                )}
              </div>
            </div>

            <div style={{ marginBottom: "1rem", padding: "1rem", backgroundColor: isResultsPublished ? "#d1fae5" : "#fee2e2", borderRadius: "0.5rem" }}>
              <strong>
                Status: {isResultsPublished ? "Published" : "Unpublished"}
              </strong>
              <p className="small">
                {isResultsPublished
                  ? "Results are visible to students and candidates."
                  : "Results are only visible to administrators. Publish to make them visible to students and candidates."}
              </p>
            </div>

            {loading ? (
              <p>Loading results...</p>
            ) : results.length === 0 ? (
              <p>No votes recorded yet for this election.</p>
            ) : (
              <div>
                {Object.entries(groupedResults).map(([postName, postResults]) => (
                  <div key={postName} style={{ marginBottom: "2rem" }}>
                    <h4 style={{ marginBottom: "1rem", borderBottom: "2px solid #e2e8f0", paddingBottom: "0.5rem" }}>
                      {postName}
                    </h4>
                    <div className="results-grid">
                      {postResults.map((result) => (
                        <div
                          key={result.candidateId + result.postName}
                          className="result-card"
                        >
                          {result.photoUrl ? (
                            <img
                              src={getImageUrl(result.photoUrl)}
                              alt={result.candidateName}
                            />
                          ) : (
                            <div className="avatar-fallback">
                              {result.candidateName.substring(0, 2).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <strong>{result.candidateName}</strong>
                            <p className="manifesto">{result.postName}</p>
                            <p style={{ fontSize: "1.25rem", fontWeight: "bold", color: "#0ea5e9" }}>
                              {result.votes} {result.votes === 1 ? "vote" : "votes"}
                            </p>
                          </div>
                          {result.logoUrl && (
                            <img
                              src={getImageUrl(result.logoUrl)}
                              alt={`${result.candidateName} logo`}
                              style={{ borderRadius: "0.5rem", border: "none" }}
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {!selectedElection && (
          <section className="card">
            <p>Please select an election to view and manage results.</p>
          </section>
        )}
      </div>
    </section>
  );
};

export default AdminResults;

