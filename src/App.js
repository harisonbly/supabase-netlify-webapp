import React, { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://nhwlvwpzwmpciwztqgkw.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5od2x2d3B6d21wY2l3enRxZ2t3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTQ1NTMzMjIsImV4cCI6MjA3MDEyOTMyMn0.TRnUfmzetnUmdOfshoIXaWcf5O-pKulXMh0c98RfmLw";

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

export default function App() {
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState("");

  // Check auth session
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { subscription } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch notes for logged in user
  useEffect(() => {
    if (session?.user) {
      fetchNotes();
    } else {
      setNotes([]);
    }
  }, [session]);

  async function fetchNotes() {
    const { data, error } = await supabase
      .from("notes")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: false });
    if (error) {
      alert("Error fetching notes: " + error.message);
    } else {
      setNotes(data);
    }
  }

  async function signUp() {
    const { error } = await supabase.auth.signUp({ email, password });
    if (error) {
      alert(error.message);
    } else {
      alert("Check your email for the confirmation link.");
    }
  }

  async function signIn() {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      alert(error.message);
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function addNote() {
    if (!newNote.trim()) return;
    const { error } = await supabase.from("notes").insert([
      {
        user_id: session.user.id,
        content: newNote.trim(),
      },
    ]);
    if (error) {
      alert(error.message);
    } else {
      setNewNote("");
      fetchNotes();
    }
  }

  if (!session)
    return (
      <div style={{ maxWidth: 400, margin: "2rem auto", fontFamily: "Arial" }}>
        <h2>Sign In / Sign Up</h2>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "8px" }}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", padding: "8px", marginBottom: "8px" }}
        />
        <button onClick={signIn} style={{ padding: "10px 20px", marginRight: "10px" }}>
          Sign In
        </button>
        <button onClick={signUp} style={{ padding: "10px 20px" }}>
          Sign Up
        </button>
      </div>
    );

  return (
    <div style={{ maxWidth: 600, margin: "2rem auto", fontFamily: "Arial" }}>
      <h2>Your Notes</h2>
      <button onClick={signOut} style={{ marginBottom: "1rem" }}>
        Sign Out
      </button>
      <div>
        <input
          type="text"
          placeholder="New note"
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          style={{ width: "80%", padding: "8px" }}
        />
        <button onClick={addNote} style={{ padding: "8px 16px", marginLeft: "8px" }}>
          Add
        </button>
      </div>
      <ul style={{ marginTop: "1rem", paddingLeft: 0 }}>
        {notes.length === 0 && <li>No notes yet</li>}
        {notes.map((note) => (
          <li
            key={note.id}
            style={{
              background: "#f9f9f9",
              padding: "10px",
              marginBottom: "8px",
              listStyle: "none",
              borderRadius: "4px",
            }}
          >
            {note.content}
          </li>
        ))}
      </ul>
    </div>
  );
}
