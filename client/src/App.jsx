import {useEffect, useState} from "react";
export default function App(){
  const[form, setForm] = useState({firstName: "", lastName: "", email: ""});
  const[msg, setMsg] = useState("");
  const[users, setUsers] = useState([]);
  const[loadingUsers, setLoadingUsers] = useState(false);

  async function getUsers(){
    try {
      const res = await fetch("/api/users");
      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
      console.log(data)
      if(!res.ok) throw new Error(`Failed with error ${res.status}`);
      setUsers(data.users || [])
    } catch (err) {
      setMsg("Failed to load")
    }
  } 

  function onChange(event) {
    setForm((f) => ({...f, [event.target.name]: event.target.value}));
  }

  async function  onSubmit(event){
    console.log(event, "this is an event")
    event.preventDefault();
    setMsg("");
    try {
      const res = await fetch("/api/users", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(form)
      })

      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
      if(!res.ok){
        setMsg("Request Failed");
        return;
      }
      setMsg("Saved user");
      setForm({firstName: "", lastName: "", email: ""})
    } catch (err) {
      console.log(err);
      setMsg("error");
    }
  }

  async function deleteUser(id){
    setMsg("");
    try{
      const res = await fetch(`/api/users/${id}`, {method: "DELETE"});
      const text = await res.text();
      const data = text ? JSON.parse(text) : null;
      if(!res.ok) throw new Error(data?.error || "Delete failed");
      setMsg("User deleted");
      setUsers((prev) => prev.filter((u) => u.id !== id));
    } catch (error) {
      setMsg("delete Failed");
    }
  }

  return(
    <div>
      <button onClick={getUsers}>
          {"Refresh users"}
      </button>
      <h2>Create Users</h2>
      <form onSubmit={onSubmit}>
        <input name="firstName" placeholder="First Name" value={form.firstName} onChange={onChange} />
        <input name="lastName" placeholder="Last Name" value={form.lastName} onChange={onChange} />
        <input name="email" placeholder="Email" value={form.email} onChange={onChange} />
        <button type="submit">SAVE</button>
      </form>
      {msg && <p style={{ marginTop: 14 }}>{msg}</p>}

      <h3>Users</h3>
      {users.length == 0 ? (<p>No users yet.</p>)
      : (
        <div>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>First Name</th>
                <th> Last Name</th>
                <th>Email</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id}>
                  <td>{user.id}</td>
                  <td>{user.first_name}</td>
                  <td>{user.last_name}</td>
                  <td>{user.email}</td>
                  <td>
                    {new Date(user.created_at).toLocaleString()}
                  </td> 
                  <td>
                    <button onClick={() => deleteUser(user.id)}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )

}