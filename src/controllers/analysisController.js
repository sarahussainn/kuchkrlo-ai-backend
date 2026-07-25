// ============================================= 
// ANALYSIS CONTROLLER 
// Handles resume analysis with AI 
// ============================================= 

// Import dependencies 
const supabase = require('../config/supabase'); 
// Use Gemini instead of DeepSeek
const { analyzeResume } = require('../services/groqService');
// ✅ FIX: Import pdf-parse exactly how it is exported (Direct function)
const pdfParse = require('pdf-parse'); 
console.log('--- PDF PARSE DEBUG --- Type:', typeof pdfParse, 'Value:', pdfParse);

// Function to analyze a resume by ID 
const analyzeResumeById = async (req, res) => { 
    try { 
        const { id } = req.params; 
        const userId = req.user.userId; 

        // STEP 1: Get resume from database 
        const { data: resume, error } = await supabase 
            .from('resumes') 
            .select('*') 
            .eq('id', id) 
            .eq('user_id', userId) 
            .single(); 

        if (error || !resume) { 
            return res.status(404).json({ error: 'Resume not found' }); 
        } 

        // STEP 2: Get the file path from URL 
        const urlParts = resume.file_url.split('/public/resumes/'); 
        const filePath = urlParts[1] || resume.file_url.split('/').pop(); 

        console.log('📁 File path:', filePath); 

        // STEP 3: Download PDF from Supabase Storage 
        const { data: fileData, error: downloadError } = await supabase 
            .storage 
            .from('resumes') 
            .download(filePath); 

        if (downloadError) { 
            console.error('Download error:', downloadError); 
            return res.status(500).json({ 
                error: 'Failed to download resume', 
                details: downloadError.message 
            }); 
        } 

        // STEP 4: Extract text from PDF 
        const pdfBuffer = Buffer.from(await fileData.arrayBuffer()); 
        
        // ✅ This will now run perfectly without throwing an error
        const pdfData = await pdfParse(pdfBuffer); 
        const resumeText = pdfData.text; 

        console.log('📄 Extracted text length:', resumeText.length); 

        // STEP 5: Analyze with Gemini AI 
        const analysis = await analyzeResume(resumeText); 

        // STEP 6: Save analysis to database 
        const { data: savedAnalysis, error: saveError } = await supabase 
            .from('resume_analysis') 
            .insert([{ 
                resume_id: id, 
                resume_score: analysis.resume_score || null, 
                strengths: analysis.strengths || [], 
                missing_skills: analysis.missing_skills || [], 
                missing_sections: analysis.missing_sections || [], 
                recommendations: analysis.recommendations || [], 
                career_suggestions: analysis.career_suggestions || [] 
            }]) 
            .select() 
            .single(); 

        if (saveError) { 
            console.error('Save error:', saveError); 
            return res.status(500).json({ error: 'Failed to save analysis' }); 
        } 

        // STEP 7: Return results 
        res.json({ 
            message: 'Analysis completed successfully', 
            analysis: savedAnalysis, 
            text_preview: resumeText.substring(0, 500) + '...' 
        }); 

    } catch (error) { 
        console.error('Analysis error:', error); 
        res.status(500).json({ error: 'Failed to analyze resume' }); 
    } 
}; 

// Function to get analysis history 
const getAnalysisHistory = async (req, res) => { 
    try { 
        const userId = req.user.userId; 
        const { data: analyses, error } = await supabase 
            .from('resume_analysis') 
            .select('*, resumes(file_name, file_url)') 
            .eq('resumes.user_id', userId) 
            .order('created_at', { ascending: false }); 

        if (error) { 
            throw error; 
        } 

        res.json({ analyses: analyses }); 
    } catch (error) { 
        console.error('History error:', error); 
        res.status(500).json({ error: 'Failed to get analysis history' }); 
    } 
}; 

// Function to get a single analysis by ID 
const getAnalysisById = async (req, res) => { 
    try { 
        const { id } = req.params; 
        const userId = req.user.userId; 
        const { data: analysis, error } = await supabase 
            .from('resume_analysis') 
            .select('*, resumes(file_name, file_url)') 
            .eq('id', id) 
            .eq('resumes.user_id', userId) 
            .single(); 

        if (error || !analysis) { 
            return res.status(404).json({ error: 'Analysis not found' }); 
        } 

        res.json({ analysis: analysis }); 
    } catch (error) { 
        console.error('Get analysis error:', error); 
        res.status(500).json({ error: 'Failed to get analysis' }); 
    } 
}; 

module.exports = { 
    analyzeResumeById, 
    getAnalysisHistory, 
    getAnalysisById 
};
