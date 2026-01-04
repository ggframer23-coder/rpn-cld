/**
 * File Handling Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { saveJsonToFile, readJsonFile, generateTimestampedFilename } from '../../src/utils/fileHandling.js';

describe('fileHandling utilities', () => {
  describe('saveJsonToFile', () => {
    let createElementSpy;
    let createObjectURLSpy;
    let revokeObjectURLSpy;
    let appendChildSpy;
    let removeChildSpy;
    let clickSpy;

    beforeEach(() => {
      clickSpy = vi.fn();
      const mockLink = {
        href: '',
        download: '',
        click: clickSpy
      };

      createElementSpy = vi.spyOn(document, 'createElement').mockReturnValue(mockLink);
      appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => {});
      removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => {});
      createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:mock-url');
      revokeObjectURLSpy = vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
    });

    afterEach(() => {
      vi.restoreAllMocks();
    });

    it('should create JSON blob and download link', () => {
      const data = { test: 'data', value: 123 };
      saveJsonToFile(data, 'test.json');

      expect(createElementSpy).toHaveBeenCalledWith('a');
      expect(appendChildSpy).toHaveBeenCalled();
      expect(clickSpy).toHaveBeenCalled();
      expect(removeChildSpy).toHaveBeenCalled();
      expect(revokeObjectURLSpy).toHaveBeenCalledWith('blob:mock-url');
    });

    it('should set correct filename', () => {
      const mockLink = createElementSpy.mock.results[0]?.value;
      if (mockLink) {
        mockLink.download = '';
      }

      saveJsonToFile({}, 'my-file.json');

      expect(mockLink?.download).toBe('my-file.json');
    });

    it('should stringify data with formatting', () => {
      const data = { a: 1, b: { c: 2 } };

      // Create a spy on JSON.stringify to verify it's called correctly
      const stringifySpy = vi.spyOn(JSON, 'stringify');

      saveJsonToFile(data, 'test.json');

      expect(stringifySpy).toHaveBeenCalledWith(data, null, 2);

      stringifySpy.mockRestore();
    });

    it('should handle complex nested objects', () => {
      const data = {
        array: [1, 2, 3],
        nested: { deep: { value: 'test' } },
        nullValue: null,
        boolValue: true
      };

      expect(() => saveJsonToFile(data, 'complex.json')).not.toThrow();
    });
  });

  describe('readJsonFile', () => {
    it('should parse valid JSON file', async () => {
      const jsonData = { test: 'value', number: 42 };
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const file = new File([blob], 'test.json', { type: 'application/json' });

      const result = await readJsonFile(file);

      expect(result).toEqual(jsonData);
    });

    it('should reject invalid JSON', async () => {
      const invalidJson = 'not valid json {';
      const blob = new Blob([invalidJson], { type: 'text/plain' });
      const file = new File([blob], 'invalid.json');

      await expect(readJsonFile(file)).rejects.toThrow('Invalid JSON file');
    });

    it('should handle empty file', async () => {
      const blob = new Blob([''], { type: 'text/plain' });
      const file = new File([blob], 'empty.json');

      await expect(readJsonFile(file)).rejects.toThrow('Invalid JSON file');
    });

    it('should parse arrays', async () => {
      const jsonData = [1, 2, 3, { a: 'b' }];
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const file = new File([blob], 'array.json');

      const result = await readJsonFile(file);

      expect(result).toEqual(jsonData);
    });

    it('should parse nested objects', async () => {
      const jsonData = {
        level1: {
          level2: {
            level3: { value: 'deep' }
          }
        }
      };
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const file = new File([blob], 'nested.json');

      const result = await readJsonFile(file);

      expect(result).toEqual(jsonData);
    });

    it('should handle special characters in JSON', async () => {
      const jsonData = {
        unicode: '测试',
        emoji: '🧮',
        escaped: 'line1\nline2\ttab'
      };
      const jsonString = JSON.stringify(jsonData);
      const blob = new Blob([jsonString], { type: 'application/json' });
      const file = new File([blob], 'special.json');

      const result = await readJsonFile(file);

      expect(result).toEqual(jsonData);
    });
  });

  describe('generateTimestampedFilename', () => {
    beforeEach(() => {
      // Mock Date to return a fixed date
      vi.useFakeTimers();
      vi.setSystemTime(new Date('2026-01-03T12:00:00Z'));
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('should generate filename with date', () => {
      const filename = generateTimestampedFilename('test');
      expect(filename).toBe('test-2026-01-03.json');
    });

    it('should use custom extension', () => {
      const filename = generateTimestampedFilename('report', 'txt');
      expect(filename).toBe('report-2026-01-03.txt');
    });

    it('should default to json extension', () => {
      const filename = generateTimestampedFilename('data');
      expect(filename).toMatch(/\.json$/);
    });

    it('should pad single digit months', () => {
      vi.setSystemTime(new Date('2026-05-15T12:00:00Z'));
      const filename = generateTimestampedFilename('test');
      expect(filename).toBe('test-2026-05-15.json');
    });

    it('should pad single digit days', () => {
      vi.setSystemTime(new Date('2026-12-03T12:00:00Z'));
      const filename = generateTimestampedFilename('test');
      expect(filename).toBe('test-2026-12-03.json');
    });

    it('should handle different prefixes', () => {
      const filename1 = generateTimestampedFilename('calculator-state');
      const filename2 = generateTimestampedFilename('verify-report');

      expect(filename1).toMatch(/^calculator-state-\d{4}-\d{2}-\d{2}\.json$/);
      expect(filename2).toMatch(/^verify-report-\d{4}-\d{2}-\d{2}\.json$/);
    });

    it('should handle various extensions', () => {
      expect(generateTimestampedFilename('test', 'txt')).toMatch(/\.txt$/);
      expect(generateTimestampedFilename('test', 'csv')).toMatch(/\.csv$/);
      expect(generateTimestampedFilename('test', 'xml')).toMatch(/\.xml$/);
    });

    it('should create unique filenames for different dates', () => {
      const filename1 = generateTimestampedFilename('test');

      vi.setSystemTime(new Date('2026-01-04T12:00:00Z'));
      const filename2 = generateTimestampedFilename('test');

      expect(filename1).not.toBe(filename2);
      expect(filename1).toBe('test-2026-01-03.json');
      expect(filename2).toBe('test-2026-01-04.json');
    });
  });
});
