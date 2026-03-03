import express from "express";
import {pool} from "./db.js";

const app = express();
app.use(express.json());

app.get("/api/users", async(req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, first_name, last_name, email, created_at
            FROM public.users
            ORDER BY id DESC`
        );
        res.json({users: result.rows});
    } catch (error) {
        res.status(500).json({error: "Server Error"})
    }
})

app.post("/api/users", async(req, res) => {
    console.log(req, "this is fucking req")
    const {firstName, lastName, email} = req.body ?? {};
    try {
        const where = await pool.query("SELECT current_database() db, current_schema() schema");
        const result = await pool.query(
            `INSERT INTO public.users (first_name, last_name, email)
            VALUES ($1, $2, $3)
            RETURNING id, first_name, last_name, email, created_at`,
            [firstName, lastName, email]
        );
        return res.status(201).json({user: result.rows[0]})
    } catch (error){
        return res.status(500).json({error: "Server error"})
    }
});

app.delete("/api/users/:id", async (req, res) => {
    const id = Number(req.params.id);
    try {
        const result = await pool.query("DELETE FROM public.users WHERE id = $1 RETURNING id",
            [id]
        )
        if(result,rowCount == 0) return res.status(400).json({error: "user not found"})
        return res.json({ok: true, deletedId: result.rows[0].id})    
    } catch (error) {
        return res.status(500).json({error: "server error"})
    }
})

const port = 5057
app.listen(port, () => console.log(`API listening on ${port}`))

