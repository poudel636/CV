const express = require('express');
const router = express.Router();

const templates = [
  { id: 'modern', name: 'Modern', description: 'Clean two-column layout with accent colors', category: 'Professional', preview: 'modern', colors: ['#2563EB', '#7C3AED', '#059669', '#DC2626'] },
  { id: 'classic', name: 'Classic', description: 'Traditional single-column professional layout', category: 'Traditional', preview: 'classic', colors: ['#1F2937', '#374151', '#4B5563'] },
  { id: 'creative', name: 'Creative', description: 'Bold design for creative professionals', category: 'Creative', preview: 'creative', colors: ['#7C3AED', '#EC4899', '#F59E0B'] },
  { id: 'minimal', name: 'Minimal', description: 'Simple and elegant minimalist design', category: 'Minimal', preview: 'minimal', colors: ['#111827', '#374151', '#6B7280'] },
  { id: 'executive', name: 'Executive', description: 'Premium layout for senior professionals', category: 'Executive', preview: 'executive', colors: ['#1E3A5F', '#2C5282', '#2D3748'] },
  { id: 'tech', name: 'Tech', description: 'Developer-focused with skills visualization', category: 'Technical', preview: 'tech', colors: ['#0F172A', '#1E293B', '#0EA5E9'] }
];

router.get('/', (req, res) => res.json(templates));
router.get('/:id', (req, res) => {
  const template = templates.find(t => t.id === req.params.id);
  if (!template) return res.status(404).json({ message: 'Template not found' });
  res.json(template);
});

module.exports = router;
