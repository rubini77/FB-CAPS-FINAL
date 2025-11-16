import React, { useEffect, useState } from "react";
import axios from "axios";

function HelloComponent() {
  const [message, setMessage] = useState("");

  useEffect(() => {
    axios
      
.get("http://localhost:8080/api/public/hello", {
        withCredentials: true, // 👈 This enables sending cookies/auth headers
      })

      .then((response) => setMessage(response.data))
      .catch((error) => console.error("Error fetching hello message:", error));
  }, []);

  return (
    <div>
      <h1>API Response:</h1>
      <p>{message}</p>
    </div>
  );
}

export default HelloComponent;