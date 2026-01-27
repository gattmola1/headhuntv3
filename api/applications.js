import { supabase } from './_lib/supabase.js';
import { checkAdmin } from './_lib/auth.js';

export default async function handler(req, res) {
    const { id } = req.query;

    if (req.method === 'GET') {
        const isAdmin = checkAdmin(req);
        if (!isAdmin) return res.status(403).json({ error: 'Forbidden' });

        const { data, error } = await supabase
            .from('applications')
            .select(`
                *,
                postings (title)
            `)
            .order('created_at', { ascending: false });

        if (error) return res.status(500).json({ error: error.message });

        const formatted = data.map(app => ({
            ...app,
            job_title: app.postings ? app.postings.title : 'Unknown Job'
        }));

        return res.status(200).json({ applications: formatted });
    }

    if (req.method === 'DELETE') {
        if (!checkAdmin(req)) return res.status(403).json({ error: 'Forbidden' });
        if (!id) return res.status(400).json({ error: 'ID is required' });

        const { error } = await supabase
            .from('applications')
            .delete()
            .eq('id', id);

        if (error) return res.status(500).json({ error: error.message });
        return res.status(200).json({ message: "Application Deleted" });
    }

    return res.status(405).json({ error: 'Method Not Allowed' });
}
