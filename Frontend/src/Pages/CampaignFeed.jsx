import { useCallback, useEffect, useState } from "react";
import { useElections } from "../context/ElectionContext";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import {
  getApprovedCampaignPosts,
  getAllCampaignPosts,
  updateCampaignPost,
  deleteCampaignPost,
  rejectCampaignPost,
} from "../services/campaignPostService";
import { getImageUrl } from "../utils/imageUrl";

const CampaignFeed = () => {
  const { elections, activeElectionId, selectElection } = useElections();
  const { user } = useAuth();
  const [campaignPosts, setCampaignPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [editForm, setEditForm] = useState({
    title: "",
    content: "",
    image: null,
  });
  const [message, setMessage] = useState("");
  const { showSuccess, showError } = useToast();
  const isAdmin = user?.role === "admin";

  const loadCampaignPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = activeElectionId ? { electionId: activeElectionId } : {};
      // Admin can see all posts, others see only approved
      const data = isAdmin
        ? await getAllCampaignPosts(params)
        : await getApprovedCampaignPosts(params);
      setCampaignPosts(data);
    } catch (error) {
      console.error("Failed to load campaign posts", error);
      showError("Failed to load campaign posts");
    } finally {
      setLoading(false);
    }
  }, [activeElectionId, isAdmin]);

  useEffect(() => {
    loadCampaignPosts();
  }, [loadCampaignPosts]);

  useEffect(() => {
    if (message) {
      const timer = setTimeout(() => setMessage(""), 4000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  const handleEdit = (post) => {
    setEditingPost(post);
    setEditForm({
      title: post.title,
      content: post.content,
      image: null,
    });
  };

  const cancelEdit = () => {
    setEditingPost(null);
    setEditForm({
      title: "",
      content: "",
      image: null,
    });
  };

  const handleEditChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "image") {
      setEditForm((prev) => ({ ...prev, image: files[0] || null }));
    } else {
      setEditForm((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!editingPost) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("title", editForm.title);
      formData.append("content", editForm.content);
      if (editForm.image) {
        formData.append("image", editForm.image);
      }
      await updateCampaignPost(editingPost._id, formData);
      showSuccess("Campaign post updated successfully!");
      cancelEdit();
      await loadCampaignPosts();
    } catch (error) {
      showError(error.response?.data?.message || "Failed to update campaign post");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this campaign post? This cannot be undone.")) {
      return;
    }
    setLoading(true);
    try {
      await deleteCampaignPost(id);
      showSuccess("Campaign post deleted successfully!");
      if (editingPost?._id === id) {
        cancelEdit();
      }
      await loadCampaignPosts();
    } catch (error) {
      showError(error.response?.data?.message || "Failed to delete campaign post");
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (id) => {
    if (!window.confirm("Remove this post from the feed? It will be rejected.")) {
      return;
    }
    setLoading(true);
    try {
      const reason = prompt("Reason for removal (optional):") || "";
      await rejectCampaignPost(id, reason);
      showSuccess("Campaign post removed from feed!");
      await loadCampaignPosts();
    } catch (error) {
      showError(error.response?.data?.message || "Failed to remove campaign post");
    } finally {
      setLoading(false);
    }
  };

  const filteredPosts = campaignPosts;

  return (
    <section className="page">
      <div className="page__header">
        <h2>Campaign Feed</h2>
        <p>View approved campaign posts from candidates</p>
      </div>

      
      {message && (
        <div className={`card ${message.includes("success") ? "success" : "error"}`}>
          <p>{message}</p>
        </div>
      )}

      <div className="select-group">
        <label htmlFor="election">Filter by Election</label>
        <select
          id="election"
          value={activeElectionId || ""}
          onChange={(e) => selectElection(e.target.value)}
        >
          <option value="">All Elections</option>
          {elections.map((election) => (
            <option key={election._id} value={election._id}>
              {election.name}
            </option>
          ))}
        </select>
      </div>

      {isAdmin && editingPost && (
        <div className="card">
          <h3>Edit Campaign Post</h3>
          <form onSubmit={handleUpdate}>
            <div className="form-group">
              <label htmlFor="edit-title">Title</label>
              <input
                id="edit-title"
                type="text"
                name="title"
                value={editForm.title}
                onChange={handleEditChange}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-content">Content</label>
              <textarea
                id="edit-content"
                name="content"
                value={editForm.content}
                onChange={handleEditChange}
                rows="6"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="edit-image">Replace Image (optional)</label>
              <input
                id="edit-image"
                type="file"
                name="image"
                accept="image/*"
                onChange={handleEditChange}
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn primary" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={cancelEdit}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <p>Loading campaign posts...</p>
      ) : filteredPosts.length === 0 ? (
        <div className="card">
          <p>No campaign posts available yet.</p>
        </div>
      ) : (
        <div className="campaign-posts-grid">
          {filteredPosts.map((post) => (
            <article key={post._id} className="card campaign-post-card">
              {post.imageUrl && (
                <div className="campaign-post-image-wrapper">
                  <img
                    src={getImageUrl(post.imageUrl)}
                    alt={post.title}
                    className="campaign-post-image"
                    loading="lazy"
                    onError={(e) => {
                      console.error(
                        "Campaign feed image failed to load:",
                        post.imageUrl,
                        post
                      );
                      e.target.style.display = "none";
                      const wrapper = e.target.closest(
                        ".campaign-post-image-wrapper"
                      );
                      if (wrapper) {
                        wrapper.classList.add("campaign-post-image-wrapper--error");
                        wrapper.setAttribute("data-fallback", "true");
                      }
                    }}
                  />
                  <span className="campaign-post-image-fallback">
                    Image failed to load
                  </span>
                </div>
              )}
              <div className="campaign-post-content">
                <h3>{post.title}</h3>
                {isAdmin && post.status && (
                  <span className={`status status-${post.status}`} style={{ display: "inline-block", marginBottom: "0.5rem" }}>
                    {post.status.charAt(0).toUpperCase() + post.status.slice(1)}
                  </span>
                )}
                <p className="election-name">
                  <strong>Election:</strong> {post.election?.name || "Unknown Election"}
                </p>
                <p className="candidate-name">
                  <strong>Candidate:</strong> {post.candidate?.user?.name || "Unknown Candidate"}
                </p>
                <p>{post.content}</p>
                <p className="small">
                  Posted: {post.createdAt ? new Date(post.createdAt).toLocaleString() : "Unknown date"}
                </p>
                {isAdmin && (
                  <div className="campaign-post-actions" style={{ marginTop: "1rem", display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
                    <button
                      className="btn small"
                      onClick={() => handleEdit(post)}
                      disabled={loading}
                    >
                      Edit
                    </button>
                    <button
                      className="btn small danger"
                      onClick={() => handleDelete(post._id)}
                      disabled={loading}
                    >
                      Delete
                    </button>
                    {post.status === "approved" && (
                      <button
                        className="btn small secondary"
                        onClick={() => handleRemove(post._id)}
                        disabled={loading}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export default CampaignFeed;

