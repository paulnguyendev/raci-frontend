import { useMemo, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import DOMPurify from 'dompurify';
import { Box, Typography, FormHelperText, Button, Divider } from '@mui/material';
import { Bold, Italic, Underline, List, ListOrdered, Link as LinkIcon } from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  error?: boolean;
  helperText?: string;
  disabled?: boolean;
  maxLength?: number;
  label?: string;
}

/**
 * RichTextEditor Component
 *
 * A WCAG-compliant rich text editor for task descriptions using TipTap.
 * Supports bold, italic, underline, lists, links, headings, and code blocks.
 * All content is sanitized to prevent XSS attacks.
 */
export default function RichTextEditor({
  value,
  onChange,
  error = false,
  helperText = '',
  disabled = false,
  maxLength = 2000,
  label = 'Mô tả',
}: RichTextEditorProps) {
  const sanitizedValue = useMemo(() => {
    if (!value) return '';
    return DOMPurify.sanitize(value, {
      ALLOWED_TAGS: ['b', 'i', 'u', 'em', 'strong', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'a', 'pre', 'code'],
      ALLOWED_ATTR: ['href', 'target', 'rel']
    });
  }, [value]);

  const plainTextLength = useMemo(() => {
    const div = document.createElement('div');
    div.innerHTML = sanitizedValue;
    return div.textContent?.length || 0;
  }, [sanitizedValue]);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Link.configure({
        openOnClick: false,
      }),
    ],
    content: sanitizedValue,
    editable: !disabled,
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const div = document.createElement('div');
      div.innerHTML = html;
      const plainText = div.textContent || '';

      if (plainText.length <= maxLength) {
        onChange(html);
      }
    },
  });

  // Update editor content when value changes from outside
  useEffect(() => {
    if (editor && sanitizedValue && !editor.isActive('focus')) {
      const currentContent = editor.getHTML();
      if (currentContent !== sanitizedValue) {
        editor.commands.setContent(sanitizedValue);
      }
    }
  }, [sanitizedValue, editor]);

  if (!editor) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      {label && (
        <Typography variant="body2" sx={{ fontWeight: 500, color: '#333' }}>
          {label}
        </Typography>
      )}

      {/* Toolbar */}
      <Box
        sx={{
          display: 'flex',
          gap: 0.5,
          p: 1,
          backgroundColor: '#fafafa',
          border: '1px solid #ccc',
          borderRadius: '4px 4px 0 0',
          flexWrap: 'wrap',
          alignItems: 'center',
        }}
      >
        <Button
          size="small"
          variant={editor.isActive('bold') ? 'contained' : 'text'}
          onClick={() => editor.chain().focus().toggleBold().run()}
          disabled={disabled || !editor.can().chain().focus().toggleBold().run()}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Bold"
        >
          <Bold size={16} />
        </Button>
        <Button
          size="small"
          variant={editor.isActive('italic') ? 'contained' : 'text'}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          disabled={disabled || !editor.can().chain().focus().toggleItalic().run()}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Italic"
        >
          <Italic size={16} />
        </Button>
        <Button
          size="small"
          variant={editor.isActive('underline') ? 'contained' : 'text'}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          disabled={disabled}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Underline"
        >
          <Underline size={16} />
        </Button>

        <Divider orientation="vertical" sx={{ my: 0.5, mx: 0.5 }} />

        <Button
          size="small"
          variant={editor.isActive('bulletList') ? 'contained' : 'text'}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          disabled={disabled || !editor.can().chain().focus().toggleBulletList().run()}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Bullet List"
        >
          <List size={16} />
        </Button>
        <Button
          size="small"
          variant={editor.isActive('orderedList') ? 'contained' : 'text'}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          disabled={disabled || !editor.can().chain().focus().toggleOrderedList().run()}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Ordered List"
        >
          <ListOrdered size={16} />
        </Button>

        <Divider orientation="vertical" sx={{ my: 0.5, mx: 0.5 }} />

        <Button
          size="small"
          variant={editor.isActive('link') ? 'contained' : 'text'}
          onClick={() => {
            const url = prompt('Enter URL:');
            if (url) {
              editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
            }
          }}
          disabled={disabled}
          sx={{ minWidth: '32px', p: 0.5 }}
          title="Add Link"
        >
          <LinkIcon size={16} />
        </Button>
      </Box>

      {/* Editor */}
      <Box
        sx={{
          border: error ? '1px solid #d32f2f' : '1px solid #ccc',
          borderTop: 'none',
          borderRadius: '0 0 4px 4px',
          backgroundColor: disabled ? '#f5f5f5' : '#fff',
          '& .ProseMirror': {
            p: 2,
            minHeight: '120px',
            maxHeight: '300px',
            overflowY: 'auto',
            fontSize: '14px',
            lineHeight: 1.6,
            outline: 'none',
            color: disabled ? '#999' : '#333',
            '&:focus': {
              outline: 'none',
            },
            '& p': { margin: '0.5em 0' },
            '& ul, & ol': { marginLeft: '1.5em', margin: '0.5em 0' },
            '& a': { color: '#1976d2', textDecoration: 'underline' },
            '& code': {
              backgroundColor: '#f5f5f5',
              padding: '2px 4px',
              borderRadius: '3px',
              fontFamily: 'monospace',
            },
            '& pre': {
              backgroundColor: '#f5f5f5',
              padding: '12px',
              borderRadius: '4px',
              overflow: 'auto',
              '& code': {
                backgroundColor: 'transparent',
                padding: 0,
              },
            },
          },
        }}
      >
        <EditorContent editor={editor} />
      </Box>

      {/* Character count */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="caption" sx={{ color: plainTextLength > maxLength * 0.9 ? '#f57c00' : '#999' }}>
          {plainTextLength} / {maxLength} ký tự
        </Typography>
        {error && helperText && (
          <FormHelperText error>{helperText}</FormHelperText>
        )}
      </Box>
    </Box>
  );
}

