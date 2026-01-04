/**
 * File Handling Utilities
 * Functions for downloading and uploading JSON files
 */

/**
 * Save a JavaScript object as a JSON file
 * @param {Object} data - Data to save
 * @param {string} filename - Name of the file
 */
export function saveJsonToFile(data, filename) {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}

/**
 * Read and parse a JSON file from file input
 * @param {File} file - File object from input
 * @returns {Promise<Object>} Parsed JSON data
 */
export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        resolve(data);
      } catch (error) {
        reject(new Error('Invalid JSON file: ' + error.message));
      }
    };

    reader.onerror = () => {
      reject(new Error('Failed to read file'));
    };

    reader.readAsText(file);
  });
}

/**
 * Generate filename with timestamp
 * @param {string} prefix - Filename prefix
 * @param {string} extension - File extension (default: 'json')
 * @returns {string} Filename with timestamp
 */
export function generateTimestampedFilename(prefix, extension = 'json') {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  return `${prefix}-${year}-${month}-${day}.${extension}`;
}
