/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, BookOpen, PenTool, Copy, CheckCircle, Loader2 } from 'lucide-react';

export default function App() {
  const [previousSummary, setPreviousSummary] = useState('');
  const [previousChapter, setPreviousChapter] = useState('');
  const [nextChapterOutline, setNextChapterOutline] = useState('');
  const [generatedText, setGeneratedText] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleGenerate = async () => {
    if (!previousSummary || !previousChapter || !nextChapterOutline) {
      setError('请完整填写所有的剧情信息，以便更好生成。');
      return;
    }

    setIsGenerating(true);
    setError('');
    
    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          previousSummary,
          previousChapter,
          nextChapterOutline
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || '生成失败');
      }

      setGeneratedText(data.text);
    } catch (err: any) {
      setError(err.message || '网络连接发生错误，请重试');
    } finally {
      setIsGenerating(false);
    }
  };

  const copyToClipboard = () => {
    if (!generatedText) return;
    navigator.clipboard.writeText(generatedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-rose-200">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-rose-500 p-2 rounded-xl text-white">
              <Sparkles className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900 tracking-tight">番茄爆款引擎</h1>
              <p className="text-xs text-gray-500 font-medium">百万爽文·一键续写</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column - Inputs */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col space-y-5">
            <div>
              <h2 className="text-lg font-bold flex items-center space-x-2 text-gray-800">
                <BookOpen className="w-5 h-5 text-rose-500" />
                <span>剧情底料注入</span>
              </h2>
              <p className="text-sm text-gray-500 mt-1">喂饱AI前置信息，生成的剧情才不会崩盘。</p>
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-700 text-sm rounded-lg border border-red-100">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  一、前面的剧情梗概
                </label>
                <textarea
                  value={previousSummary}
                  onChange={(e) => setPreviousSummary(e.target.value)}
                  placeholder="例如：主角叶辰是个废物赘婿，其实真实身份是龙王..."
                  className="w-full rounded-xl border-gray-200 shadow-sm focus:border-rose-500 focus:ring-rose-500 text-sm p-3 border bg-gray-50 hover:bg-white transition-colors"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  二、上一章剧情
                </label>
                <textarea
                  value={previousChapter}
                  onChange={(e) => setPreviousChapter(e.target.value)}
                  placeholder="例如：家族晚宴上，反派赵公子当面嘲笑叶辰送的玉佩是假货，大厅所有人都在看笑话，叶辰刚准备掏出..."
                  className="w-full rounded-xl border-gray-200 shadow-sm focus:border-rose-500 focus:ring-rose-500 text-sm p-3 border bg-gray-50 hover:bg-white transition-colors"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">
                  三、本章大纲走势 (核心打脸点)
                </label>
                <textarea
                  value={nextChapterOutline}
                  onChange={(e) => setNextChapterOutline(e.target.value)}
                  placeholder="例如：古董界泰斗登场，惊呼玉佩是无价之宝。反派被啪啪打脸，甚至下跪求饶。获得万众瞩目，留扣子：首富登门拜访。"
                  className="w-full rounded-xl border-gray-200 shadow-sm focus:border-rose-500 focus:ring-rose-500 text-sm p-3 border bg-gray-50 hover:bg-white transition-colors"
                  rows={4}
                />
              </div>
            </div>

            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full flex items-center justify-center space-x-2 bg-gray-900 hover:bg-gray-800 text-white p-4 rounded-xl font-bold transition-all disabled:opacity-70 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>正在疯狂码字中 (约需10-20秒)...</span>
                </>
              ) : (
                <>
                  <PenTool className="w-5 h-5" />
                  <span>一键生成四千字爽文</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column - Output */}
        <div className="lg:col-span-7 flex flex-col">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-gray-800 flex items-center space-x-2">
                <span>生成稿件预览</span>
                {generatedText && <span className="text-xs bg-rose-100 text-rose-700 px-2 py-1 rounded-full">四千字规模</span>}
              </h2>

              {generatedText && (
                <button
                  onClick={copyToClipboard}
                  className="flex items-center space-x-2 text-sm font-medium text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors border border-gray-200"
                >
                  {copied ? <CheckCircle className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? '已复制' : '一键复制'}</span>
                </button>
              )}
            </div>

            <div className="flex-1 bg-gray-50 p-6 rounded-xl border border-gray-100 overflow-y-auto max-h-[750px]">
              {generatedText ? (
                <div 
                  className="prose prose-p:my-4 prose-p:leading-relaxed prose-headings:text-gray-900 prose-p:text-gray-800 text-[15px] sm:text-base whitespace-pre-wrap font-medium"
                >
                  {generatedText}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4 py-32">
                  <BookOpen className="w-12 h-12 text-gray-200" />
                  <p>在此处见证爆款爽文的诞生</p>
                </div>
              )}
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
