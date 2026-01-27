export default async function handler(req, res) {
    const { pathname } = new URL(req.url, `http://${req.headers.host}`);
    const parts = pathname.split('/').filter(Boolean); // e.g., ["api", "jobs", "123"]

    // Default to index handler if no sub-path
    const resource = parts[1] || 'index';

    try {
        let module;

        switch (resource) {
            case 'login':
                module = await import('./_handlers/login.js');
                break;
            case 'jobs':
                if (parts[2]) {
                    req.query = { ...req.query, id: parts[2] };
                    module = await import('./_handlers/jobs_id.js');
                } else {
                    module = await import('./_handlers/jobs.js');
                }
                break;
            case 'prospects':
                if (parts[2]) {
                    req.query = { ...req.query, id: parts[2] };
                    module = await import('./_handlers/prospects_id.js');
                } else {
                    module = await import('./_handlers/prospects.js');
                }
                break;
            case 'collaborators':
                if (parts[2]) {
                    req.query = { ...req.query, id: parts[2] };
                    module = await import('./_handlers/collaborators_id.js');
                } else {
                    module = await import('./_handlers/collaborators.js');
                }
                break;
            case 'ideas':
                if (parts[2] === 'participants') {
                    // This matches /api/ideas/participants?id=... or similar
                    // But look at existing ideas structure: api/ideas/[id]/participants.js
                    // URL might be /api/ideas/123/participants
                    module = await import('./_handlers/ideas_participants.js');
                } else if (parts[2]) {
                    req.query = { ...req.query, id: parts[2] };
                    module = await import('./_handlers/ideas_id.js');
                } else {
                    module = await import('./_handlers/ideas.js');
                }
                break;
            default:
                return res.status(404).json({ error: 'Endpoint not found' });
        }

        if (module && module.default) {
            return await module.default(req, res);
        } else {
            return res.status(500).json({ error: 'Failed to load handler' });
        }
    } catch (err) {
        console.error('Routing Error:', err);
        return res.status(500).json({ error: 'Internal Server Error', details: err.message });
    }
}
