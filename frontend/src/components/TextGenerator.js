import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  TextField,
  Typography,
  Paper,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Slider,
  Divider,
  IconButton,
  Tooltip,
  CircularProgress,
  Tabs,
  Tab,
  Card,
  CardContent,
  CardActions,
} from '@mui/material';
import {
  ContentCopy as ContentCopyIcon,
  Download as DownloadIcon,
  History as HistoryIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus, vs } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { toast } from 'react-toastify';
import axios from 'axios';

const TextGenerator = () => {
  const [prompt, setPrompt] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [tabValue, setTabValue] = useState('preview');
  
  // Settings
  const [settings, setSettings] = useState({
    writingMode: 'blog',
    tone: 'neutral',
    maxLength: 200,
    temperature: 0.7,
    topP: 0.9,
  });

  // Load history from localStorage on component mount
  useEffect(() => {
    const savedHistory = localStorage.getItem('generationHistory');
    if (savedHistory) {
      setHistory(JSON.parse(savedHistory));
    }
  }, []);

  // Save history to localStorage when it changes
  useEffect(() => {
    if (history.length > 0) {
      localStorage.setItem('generationHistory', JSON.stringify(history));
    }
  }, [history]);

  const handleSettingChange = (setting, value) => {
    setSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  // Create axios instance with base URL
  const api = axios.create({
    baseURL: 'http://localhost:8000',
    timeout: 60000, // 60 seconds timeout
  });

  const generateText = async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsGenerating(true);
    
    try {
      console.log('Sending request to backend with data:', {
        prompt,
        max_length: settings.maxLength,
        temperature: settings.temperature,
        top_p: settings.topP,
      });

      const response = await api.post('/generate', {
        prompt,
        max_length: settings.maxLength,
        temperature: settings.temperature,
        top_p: settings.topP,
        writing_mode: settings.writingMode,
        tone: settings.tone,
      });
      
      console.log('API Response:', response.data);
      
      // Handle different response formats
      const responseData = response.data;
      const generatedText = responseData.generated_text || responseData.generatedText || '';
      const responseId = responseData.id || Date.now().toString();
      
      setGeneratedText(generatedText);
      
      // Add to history
      const newItem = {
        id: responseId,
        prompt,
        generatedText: generatedText,
        timestamp: new Date().toISOString(),
        settings: { ...settings }
      };
      
      setHistory(prev => [newItem, ...prev].slice(0, 50)); // Keep only last 50 items
      setTabValue('preview');
      
    } catch (error) {
      console.error('Error generating text:', error);
      let errorMessage = 'Failed to generate text. Please try again.';
      
      if (error.response) {
        // The request was made and the server responded with a status code
        // that falls out of the range of 2xx
        console.error('Response data:', error.response.data);
        console.error('Response status:', error.response.status);
        console.error('Response headers:', error.response.headers);
        errorMessage = error.response.data?.detail || errorMessage;
      } else if (error.request) {
        // The request was made but no response was received
        console.error('No response received:', error.request);
        errorMessage = 'No response from the server. Is the backend running?';
      } else {
        // Something happened in setting up the request that triggered an Error
        console.error('Error setting up request:', error.message);
      }
      
      toast.error(errorMessage);
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generatedText);
    toast.success('Copied to clipboard!');
  };

  const downloadAsFile = () => {
    const element = document.createElement('a');
    const file = new Blob([generatedText], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `ai-generated-${new Date().toISOString().slice(0, 10)}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const loadFromHistory = (item) => {
    setPrompt(item.prompt);
    setGeneratedText(item.generatedText);
    setSettings(item.settings);
    setShowHistory(false);
    setTabValue('preview');
  };

  const clearAll = () => {
    setPrompt('');
    setGeneratedText('');
  };

  const wordCount = generatedText ? generatedText.split(/\s+/).filter(Boolean).length : 0;
  const charCount = generatedText ? generatedText.length : 0;

  const renderMarkdown = () => (
    <ReactMarkdown
      rehypePlugins={[rehypeRaw, remarkGfm]}
      components={{
        code({ node, inline, className, children, ...props }) {
          const match = /language-(\w+)/.exec(className || '');
          return !inline && match ? (
            <SyntaxHighlighter
              style={document.body.classList.contains('dark') ? vscDarkPlus : vs}
              language={match[1]}
              PreTag="div"
              {...props}
            >
              {String(children).replace(/\n$/, '')}
            </SyntaxHighlighter>
          ) : (
            <code className={className} {...props}>
              {children}
            </code>
          );
        },
      }}
    >
      {generatedText}
    </ReactMarkdown>
  );

  return (
    <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
      <Grid container spacing={3}>
        {/* Left Column - Input and Settings */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ p: 3, mb: 3 }}>
            <Typography variant="h6" gutterBottom>
              Text Generation
            </Typography>
            
            <TextField
              fullWidth
              multiline
              rows={6}
              variant="outlined"
              label="Enter your prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Type your prompt here..."
              sx={{ mb: 2 }}
            />

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel>Writing Mode</InputLabel>
                  <Select
                    value={settings.writingMode}
                    label="Writing Mode"
                    onChange={(e) => handleSettingChange('writingMode', e.target.value)}
                  >
                    <MenuItem value="blog">Blog Post</MenuItem>
                    <MenuItem value="story">Story</MenuItem>
                    <MenuItem value="poem">Poem</MenuItem>
                    <MenuItem value="code">Code</MenuItem>
                    <MenuItem value="social">Social Media</MenuItem>
                    <MenuItem value="email">Email</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth size="small" sx={{ mb: 2 }}>
                  <InputLabel>Tone</InputLabel>
                  <Select
                    value={settings.tone}
                    label="Tone"
                    onChange={(e) => handleSettingChange('tone', e.target.value)}
                  >
                    <MenuItem value="formal">Formal</MenuItem>
                    <MenuItem value="casual">Casual</MenuItem>
                    <MenuItem value="humorous">Humorous</MenuItem>
                    <MenuItem value="professional">Professional</MenuItem>
                    <MenuItem value="friendly">Friendly</MenuItem>
                    <MenuItem value="academic">Academic</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Box sx={{ mb: 3 }}>
              <Typography id="max-length-slider" gutterBottom>
                Max Length: {settings.maxLength} tokens
              </Typography>
              <Slider
                value={settings.maxLength}
                onChange={(e, value) => handleSettingChange('maxLength', value)}
                min={50}
                max={1000}
                step={10}
                valueLabelDisplay="auto"
                aria-labelledby="max-length-slider"
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography id="temperature-slider" gutterBottom>
                Temperature: {settings.temperature.toFixed(1)}
              </Typography>
              <Slider
                value={settings.temperature}
                onChange={(e, value) => handleSettingChange('temperature', value)}
                min={0.1}
                max={1.5}
                step={0.1}
                valueLabelDisplay="auto"
                aria-labelledby="temperature-slider"
              />
              <Typography variant="caption" display="block" color="text.secondary">
                Lower values make the output more focused and deterministic.
              </Typography>
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
              <Button
                variant="outlined"
                onClick={() => setShowHistory(!showHistory)}
                startIcon={<HistoryIcon />}
              >
                History
              </Button>
              <Box>
                <Button
                  variant="outlined"
                  onClick={clearAll}
                  disabled={!prompt && !generatedText}
                  sx={{ mr: 1 }}
                >
                  Clear
                </Button>
                <Button
                  variant="contained"
                  color="primary"
                  onClick={generateText}
                  disabled={isGenerating || !prompt.trim()}
                >
                  {isGenerating ? (
                    <>
                      <CircularProgress size={24} sx={{ mr: 1 }} />
                      Generating...
                    </>
                  ) : (
                    'Generate'
                  )}
                </Button>
              </Box>
            </Box>
          </Paper>
        </Grid>

        {/* Right Column - Output */}
        <Grid item xs={12} md={6}>
          <Paper elevation={3} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs
                value={tabValue}
                onChange={(e, newValue) => setTabValue(newValue)}
                aria-label="output tabs"
              >
                <Tab label="Preview" value="preview" />
                <Tab label="Markdown" value="markdown" />
                <Tab label="Raw Text" value="raw" />
              </Tabs>
            </Box>
            
            <Box sx={{ p: 2, flexGrow: 1, overflow: 'auto', minHeight: '300px' }}>
              {tabValue === 'preview' && (
                <Box className="markdown-content">
                  {generatedText ? renderMarkdown() : (
                    <Typography color="text.secondary" sx={{ fontStyle: 'italic' }}>
                      Generated content will appear here...
                    </Typography>
                  )}
                </Box>
              )}
              
              {tabValue === 'markdown' && (
                <TextField
                  fullWidth
                  multiline
                  rows={15}
                  variant="outlined"
                  value={generatedText}
                  onChange={(e) => setGeneratedText(e.target.value)}
                  InputProps={{
                    style: {
                      fontFamily: 'monospace',
                      fontSize: '0.875rem',
                    },
                  }}
                />
              )}
              
              {tabValue === 'raw' && (
                <Box
                  component="pre"
                  sx={{
                    whiteSpace: 'pre-wrap',
                    fontFamily: 'monospace',
                    p: 1,
                    bgcolor: 'background.default',
                    borderRadius: 1,
                    overflow: 'auto',
                    maxHeight: '400px',
                  }}
                >
                  {generatedText || 'No content generated yet.'}
                </Box>
              )}
            </Box>
            
            <Divider />
            
            <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Box>
                <Typography variant="caption" color="text.secondary">
                  Words: {wordCount} | Characters: {charCount}
                </Typography>
              </Box>
              <Box>
                <Tooltip title="Copy to clipboard">
                  <IconButton
                    onClick={copyToClipboard}
                    disabled={!generatedText}
                    size="small"
                    sx={{ mr: 1 }}
                  >
                    <ContentCopyIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Download as file">
                  <IconButton
                    onClick={downloadAsFile}
                    disabled={!generatedText}
                    size="small"
                  >
                    <DownloadIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* History Panel */}
      {showHistory && (
        <Box sx={{ mt: 3 }}>
          <Paper elevation={3} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">Generation History</Typography>
              <IconButton onClick={() => setShowHistory(false)} size="small">
                <ClearIcon />
              </IconButton>
            </Box>
            
            {history.length === 0 ? (
              <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>
                No history yet. Your generations will appear here.
              </Typography>
            ) : (
              <Grid container spacing={2}>
                {history.map((item) => (
                  <Grid item xs={12} sm={6} md={4} key={item.id}>
                    <Card>
                      <CardContent sx={{ pb: 1 }}>
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {new Date(item.timestamp).toLocaleString()}
                        </Typography>
                        <Typography variant="body2" noWrap sx={{ mb: 1 }}>
                          <strong>Prompt:</strong> {item.prompt.substring(0, 100)}
                          {item.prompt.length > 100 ? '...' : ''}
                        </Typography>
                        <Typography variant="body2" noWrap>
                          <strong>Generated:</strong> {item.generatedText.substring(0, 100)}
                          {item.generatedText.length > 100 ? '...' : ''}
                        </Typography>
                      </CardContent>
                      <CardActions sx={{ justifyContent: 'flex-end', pt: 0 }}>
                        <Button size="small" onClick={() => loadFromHistory(item)}>
                          Load
                        </Button>
                      </CardActions>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            )}
          </Paper>
        </Box>
      )}
    </Box>
  );
};

export default TextGenerator;
