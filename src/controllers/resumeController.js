const supabase = require('../config/supabase');

const uploadResume = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }

        const userId = req.user.userId;
        const file = req.file;
        const fileName = file.originalname;
        const fileBuffer = file.buffer;

        const { data, error } = await supabase
            .storage
            .from('resumes')
            .upload(`${userId}/${Date.now()}-${fileName}`, fileBuffer, {
                contentType: file.mimetype
            });

        if (error) {
            console.error('Storage error:', error);
            return res.status(500).json({ error: 'Failed to upload file' });
        }

        const { data: urlData } = supabase
            .storage
            .from('resumes')
            .getPublicUrl(data.path);

        const fileUrl = urlData.publicUrl;

        const { data: resume, error: dbError } = await supabase
            .from('resumes')
            .insert([{
                user_id: userId,
                file_name: fileName,
                file_url: fileUrl
            }])
            .select()
            .single();

        if (dbError) {
            console.error('Database error:', dbError);
            return res.status(500).json({ error: 'Failed to save resume' });
        }

        res.status(201).json({
            message: 'Resume uploaded successfully',
            resume: resume
        });

    } catch (error) {
        console.error('Upload error:', error);
        res.status(500).json({ error: 'Upload failed' });
    }
};

const getResumes = async (req, res) => {
    try {
        const userId = req.user.userId;

        const { data: resumes, error } = await supabase
            .from('resumes')
            .select('*')
            .eq('user_id', userId)
            .order('uploaded_at', { ascending: false });

        if (error) throw error;

        res.json({ resumes: resumes });

    } catch (error) {
        console.error('Get resumes error:', error);
        res.status(500).json({ error: 'Failed to get resumes' });
    }
};

const getResumeById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const { data: resume, error } = await supabase
            .from('resumes')
            .select('*')
            .eq('id', id)
            .eq('user_id', userId)
            .single();

        if (error || !resume) {
            return res.status(404).json({ error: 'Resume not found' });
        }

        res.json({ resume: resume });

    } catch (error) {
        console.error('Get resume error:', error);
        res.status(500).json({ error: 'Failed to get resume' });
    }
};

const deleteResume = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.user.userId;

        const { data: resume, error: findError } = await supabase
            .from('resumes')
            .select('*')
            .eq('id', id)
            .eq('user_id', userId)
            .single();

        if (findError || !resume) {
            return res.status(404).json({ error: 'Resume not found' });
        }

        const { error: deleteError } = await supabase
            .from('resumes')
            .delete()
            .eq('id', id);

        if (deleteError) throw deleteError;

        res.json({ message: 'Resume deleted successfully' });

    } catch (error) {
        console.error('Delete resume error:', error);
        res.status(500).json({ error: 'Failed to delete resume' });
    }
};

module.exports = {
    uploadResume,
    getResumes,
    getResumeById,
    deleteResume
};