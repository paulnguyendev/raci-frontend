import React, { useState, useRef, useEffect } from 'react';
import {
  Box,
  Button,
  Typography,
  Paper,
  IconButton,
  Alert,
  List,
  ListItem,
  ListItemText,
} from '@mui/material';
import { Upload, X, Download, File } from 'lucide-react';

interface FileMetadata {
  id: string;
  filename: string;
  original_name: string;
  size: number;
  mime_type: string;
  path: string;
  uploaded_by: number;
  uploaded_at: string;
}

interface FileUploadComponentProps {
  maxFiles?: number;
  maxSize?: number; // in bytes
  acceptedTypes?: string[];
  onFilesSelected?: (files: File[]) => void;
  onError?: (errors: string[]) => void;
  existingFiles?: FileMetadata[];
  onDeleteFile?: (fileId: string) => void;
  disabled?: boolean;
}

const DEFAULT_ACCEPTED_TYPES = ['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png', 'txt', 'zip'];
const DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5MB

export const FileUploadComponent: React.FC<FileUploadComponentProps> = ({
  maxFiles = 5,
  maxSize = DEFAULT_MAX_SIZE,
  acceptedTypes = DEFAULT_ACCEPTED_TYPES,
  onFilesSelected,
  onError,
  existingFiles = [],
  onDeleteFile,
  disabled = false,
}) => {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle paste screenshot
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const blob = items[i].getAsFile();
          if (blob) {
            // Create a File-like object from blob
            const file = Object.assign(blob, {
              name: `screenshot-${Date.now()}.png`,
              lastModified: Date.now(),
            }) as any as File;

            const dataTransfer = new DataTransfer();
            dataTransfer.items.add(file);
            const { valid, errors: validationErrors } = validateFiles(dataTransfer.files);

            if (validationErrors.length > 0) {
              setErrors(validationErrors);
              if (onError) {
                onError(validationErrors);
              }
              return;
            }

            setErrors([]);
            const newFiles = [...selectedFiles, ...valid];
            setSelectedFiles(newFiles);

            if (onFilesSelected) {
              onFilesSelected(newFiles);
            }
          }
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [selectedFiles, onFilesSelected, onError]);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const validateFiles = (files: FileList): { valid: File[]; errors: string[] } => {
    const validFiles: File[] = [];
    const newErrors: string[] = [];
    const totalFiles = selectedFiles.length + existingFiles.length + files.length;

    if (totalFiles > maxFiles) {
      newErrors.push(`Maximum ${maxFiles} files allowed. You have ${totalFiles} files.`);
    }

    Array.from(files).forEach((file) => {
      // Check file size
      if (file.size > maxSize) {
        newErrors.push(`${file.name} exceeds maximum size of ${formatFileSize(maxSize)}`);
        return;
      }

      // Check file type
      const extension = file.name.split('.').pop()?.toLowerCase();
      if (!extension || !acceptedTypes.includes(extension)) {
        newErrors.push(`${file.name} has unsupported file type`);
        return;
      }

      validFiles.push(file);
    });

    return { valid: validFiles, errors: newErrors };
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files) return;

    const { valid, errors: validationErrors } = validateFiles(files);

    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      if (onError) {
        onError(validationErrors);
      }
      return;
    }

    setErrors([]);
    const newFiles = [...selectedFiles, ...valid];
    setSelectedFiles(newFiles);

    if (onFilesSelected) {
      onFilesSelected(newFiles);
    }

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleRemoveFile = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    setSelectedFiles(newFiles);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    if (files) {
      handleFileSelect({
        target: { files },
      } as React.ChangeEvent<HTMLInputElement>);
    }
  };



  return (
    <Box sx={{ width: '100%' }}>
      {/* Upload Area */}
      <Paper
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        sx={{
          p: 3,
          textAlign: 'center',
          border: '2px dashed #ccc',
          borderRadius: 2,
          cursor: disabled ? 'not-allowed' : 'pointer',
          backgroundColor: disabled ? '#f5f5f5' : '#fafafa',
          transition: 'all 0.3s ease',
          ...(
            !disabled && {
              '&:hover': {
                borderColor: '#1976d2',
                backgroundColor: '#f0f7ff',
              },
            }
          ),
          opacity: disabled ? 0.6 : 1,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          onChange={handleFileSelect}
          disabled={disabled}
          style={{ display: 'none' }}
          accept={acceptedTypes.map((type) => `.${type}`).join(',')}
        />

        <Upload size={32} style={{ marginBottom: 8, color: '#1976d2' }} />
        <Typography variant="h6" sx={{ mb: 1 }}>
          Drag and drop files here
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
          or click to select files
        </Typography>

        <Button
          variant="contained"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled}
          startIcon={<Upload size={20} />}
        >
          Select Files
        </Button>

        <Typography variant="caption" display="block" sx={{ mt: 2, color: '#666' }}>
          Max file size: {formatFileSize(maxSize)} | Max files: {maxFiles}
        </Typography>
      </Paper>

      {/* Error Messages */}
      {errors.length > 0 && (
        <Alert severity="error" sx={{ mt: 2 }}>
          <ul style={{ margin: 0, paddingLeft: 20 }}>
            {errors.map((error, index) => (
              <li key={index}>{error}</li>
            ))}
          </ul>
        </Alert>
      )}

      {/* Selected Files List */}
      {selectedFiles.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Selected Files ({selectedFiles.length}/{maxFiles})
          </Typography>
          <List>
            {selectedFiles.map((file, index) => (
              <ListItem
                key={index}
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={() => handleRemoveFile(index)}
                    disabled={disabled}
                  >
                    <X size={20} />
                  </IconButton>
                }
              >
                <File size={20} style={{ marginRight: 12 }} />
                <ListItemText
                  primary={file.name}
                  secondary={formatFileSize(file.size)}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}

      {/* Existing Files List */}
      {existingFiles.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>
            Attached Files ({existingFiles.length})
          </Typography>
          <List>
            {existingFiles.map((file) => (
              <ListItem
                key={file.id}
                secondaryAction={
                  <>
                    <IconButton
                      edge="end"
                      href={`/api/tasks/files/${file.id}/download`}
                      title="Download"
                    >
                      <Download size={20} />
                    </IconButton>
                    {onDeleteFile && (
                      <IconButton
                        edge="end"
                        onClick={() => onDeleteFile(file.id)}
                        title="Delete"
                      >
                        <X size={20} />
                      </IconButton>
                    )}
                  </>
                }
              >
                <File size={20} style={{ marginRight: 12 }} />
                <ListItemText
                  primary={file.original_name}
                  secondary={`${formatFileSize(file.size)} • ${new Date(file.uploaded_at).toLocaleDateString()}`}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      )}
    </Box>
  );
};

export default FileUploadComponent;

