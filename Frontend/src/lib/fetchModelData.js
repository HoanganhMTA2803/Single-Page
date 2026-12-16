async function fetchModel(url) {
  const endpoint = url.startsWith("/api") ? url : `/api${url}`;
  const response = await fetch(`http://localhost:8081${endpoint}`, {
    method: "GET",
    credentials: "include",
  });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  const result = await response.json();
  return result;
}

export default fetchModel;