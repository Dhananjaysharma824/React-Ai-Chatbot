export function checkHeading(str) {
  return /^#+/.test(str.trim());
}

export function detectCodeBlock(str) {
  return str.includes("```");
}

export function replaceHeadingstarts(str) {
  // Remove markdown heading symbols (# # # etc)
  return str.replace(/^#+\s*/g, "");
}

export function formatMarkdown(str) {
  if (!str) return "";
  
  let result = str;
  
  // Remove "Looking for:", "Follow-up:", and similar prefixes with asterisks
  result = result.replace(/Looking for:\*?\s*/gi, "");
  result = result.replace(/Follow-up:\*?\s*/gi, "");
  
  // Format code blocks (triple backticks with optional language)
  result = result.replace(/```([\w]*)\n([\s\S]*?)```/g, (match, lang, code) => {
    const language = lang || 'javascript';
    const cleanCode = code.trim();
    const codeId = `code-${Math.random().toString(36).substr(2, 9)}`;
    
    return `<div style="background: #1e1e1e; border: 1px solid #333; border-radius: 8px; margin: 12px 0; overflow: hidden; font-family: 'Courier New', monospace;">
      <div style="background: #2d2d2d; padding: 12px 15px; border-bottom: 1px solid #333; display: flex; justify-content: space-between; align-items: center;">
        <span style="font-size: 12px; color: #888; display: flex; align-items: center; gap: 6px;">
          <span style="font-size: 16px;">🔷</span>
          ${language}
        </span>
        <button onclick="const codeEl = document.getElementById('${codeId}'); navigator.clipboard.writeText(codeEl.textContent); this.textContent = '✅ Copied'; setTimeout(() => this.textContent = '📋 Copy', 2000);" style="background: #444; border: 1px solid #555; color: #ccc; padding: 4px 8px; border-radius: 4px; cursor: pointer; font-size: 12px; font-family: monospace; transition: all 0.3s;">📋 Copy</button>
      </div>
      <pre style="margin: 0; padding: 15px; overflow-x: auto; color: #e0e0e0; font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-wrap: break-word;" id="${codeId}"><code>${cleanCode.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>
    </div>`;
  });
  
  // Format inline code (single backticks)
  result = result.replace(/`([^`\n]+)`/g, '<code style="background: rgba(255,255,255,0.1); padding: 2px 6px; border-radius: 4px; font-family: monospace; font-size: 13px; color: #e0e0e0;">$1</code>');
  
  // Format bold text (only ** for bold)
  result = result.replace(/\*\*(.*?)\*\*/g, "<strong style='color: #fff; font-weight: 600;'>$1</strong>");
  
  // Remove any remaining asterisks
  result = result.replace(/\*/g, "");
  
  // Format line breaks
  result = result.replace(/\n/g, '<br/>');
  
  return result;
}

export function generateChatTitle(question) {
  // Generate a title from the first question
  if (!question) return "New Chat";
  const words = question.split(" ").slice(0, 5);
  let title = words.join(" ");
  if (title.length > 40) {
    title = title.substring(0, 40) + "...";
  }
  return title;
}
