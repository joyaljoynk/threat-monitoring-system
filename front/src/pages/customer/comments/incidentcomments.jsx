import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import API from "@/utils/axios";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Header from "../customerHeader";
import { useAuthStore } from "@/store/authStore"; // <-- import your auth store

export default function CustomerIncidentComments() {
  const { incidentId } = useParams();
  const navigate = useNavigate();
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  // Get logged-in user info
  const { user } = useAuthStore();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login");
  };

  const fetchComments = async () => {
    try {
      const { data } = await API.get(`/auth/customer/comments/incidentcomments/${incidentId}`);
      if (data.success) {
        setComments(data.comments);
      }
    } catch (error) {
      console.error("Error fetching comments:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    try {
      const { data } = await API.post(
        `/auth/customer/comments/incidentcomments/${incidentId}`,
        {
          text: newComment,
          author: user?.usernm || "Customer", // Use logged-in customer's name
          authorRole: user?.role === "customer" ? "Customer" : user?.role, // Use logged-in customer's role
        }
      );
      if (data.success) {
        setComments(data.comments);
        setNewComment("");
      }
    } catch (error) {
      console.error("Error adding comment:", error);
    }
  };

  useEffect(() => {
    fetchComments();
  }, [incidentId]);

  return (
    <div className="dashboard-layout">
      <Header />
      <div className="dashboard-content">
        <header className="up">
          <h1 className="h">Incident Comments</h1>
          <Button onClick={handleLogout} className="log">Logout</Button>
        </header>

        {loading ? (
          <p>Loading...</p>
        ) : comments.length === 0 ? (
          <p>No comments yet</p>
        ) : (
          <ul className="comment-list">
            {[...comments].reverse().map((comment, idx) => (
              <li
                key={idx}
                className={`comment-item ${
                  comment.authorRole === "Admin"
                    ? "admin-comment"
                    : comment.authorRole === "Staff"
                    ? "staff-comment"
                    : "customer-comment"
                }`}
              >
                <div className="comment-header">
                  <strong>{comment.author}</strong>
                  <span className="role-tag">{comment.authorRole}</span>
                  <span className="timestamp">
                    {new Date(comment.timestamp).toLocaleString()}
                  </span>
                </div>
                <p className="comment-text">{comment.text}</p>
              </li>
            ))}
          </ul>
        )}

        <div className="comment-input">
          <Input
            type="text"
            placeholder="Type a comment..."
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
          />
          <Button onClick={handleAddComment}>Send</Button>
        </div>

        <Button onClick={() => navigate(-1)}>Back</Button>
      </div>
    </div>
  );
}