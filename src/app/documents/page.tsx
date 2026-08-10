'use client';

import React, { useState } from 'react';
import { useTenant } from '@/lib/tenant-context';
import { erpStore } from '@/lib/db';
import { DocumentAccessLevel } from '@/types';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { FolderGit2, Plus, Download, Eye, Shield, History, Upload, FileText } from 'lucide-react';

export default function DocumentsPage() {
  const { activeTenant, activeUser } = useTenant();
  const tenantId = activeTenant?.id || 'tenant-demo';

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [docName, setDocName] = useState('');
  const [category, setCategory] = useState<'Client Documents' | 'Project Documents' | 'Contracts' | 'Deliverables'>('Contracts');
  const [accessLevel, setAccessLevel] = useState<DocumentAccessLevel>('client_visible');

  const documents = erpStore.getDocuments(tenantId, activeUser.role);

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName) return;

    erpStore.uploadDocument(
      tenantId,
      {
        name: docName,
        category,
        accessLevel
      },
      activeUser
    );

    setIsAddModalOpen(false);
    setDocName('');
  };

  const accessBadge: Record<DocumentAccessLevel, 'green' | 'amber' | 'rose'> = {
    client_visible: 'green',
    internal: 'amber',
    admin_only: 'rose'
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight">Central Document Repository</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Cloud file storage abstraction (Azure/S3), document version control (v1, v2), and role-based access level controls.
          </p>
        </div>
        {activeUser.role !== 'client' && (
          <Button 
            variant="primary" 
            size="sm" 
            icon={<Upload className="w-4 h-4" />}
            onClick={() => setIsAddModalOpen(true)}
          >
            Upload Document Version
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {documents.map(doc => (
          <Card key={doc.id} hoverEffect className="p-5 space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-0.5">
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100">{doc.name}</h3>
                <p className="text-xs text-slate-500">Category: {doc.category}</p>
              </div>
              <Badge variant={accessBadge[doc.accessLevel]} size="sm">
                {doc.accessLevel.replace('_', ' ')}
              </Badge>
            </div>

            {/* Version History Tree */}
            <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl space-y-2 border border-slate-100 dark:border-slate-800 text-xs">
              <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-1"><History className="w-3 h-3 text-brand-500" /> Version History</span>
                <span className="text-brand-600 font-bold">Current: {doc.currentVersion}</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {doc.versions.map((ver, idx) => (
                  <div key={idx} className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-200/60 dark:border-slate-700/60 pt-1">
                    <span className="font-mono">{ver.versionNumber} — {ver.fileName} ({ver.fileSize})</span>
                    <span className="text-[10px] text-slate-400">By {ver.uploadedBy}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
              <span className="text-slate-400">Created: {doc.createdAt.split('T')[0]}</span>
              <Button 
                variant="outline" 
                size="sm" 
                icon={<Download className="w-3.5 h-3.5" />}
                onClick={() => alert(`Generating signed URL for ${doc.name}... Download started.`)}
              >
                Download File
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Upload Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Upload New Document"
        subtitle="Saves new file to Azure Blob / S3 storage abstraction with versioning tag"
      >
        <form onSubmit={handleUploadDoc} className="space-y-4 text-xs">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Document Name *</label>
            <input
              type="text"
              required
              value={docName}
              onChange={(e) => setDocName(e.target.value)}
              placeholder="e.g. SRS_Technical_Specification_v3.pdf"
              className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="Contracts">Contracts</option>
                <option value="Project Documents">Project Documents</option>
                <option value="Client Documents">Client Documents</option>
                <option value="Deliverables">Deliverables</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Access Level Tag</label>
              <select
                value={accessLevel}
                onChange={(e) => setAccessLevel(e.target.value as DocumentAccessLevel)}
                className="w-full px-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-lg outline-none"
              >
                <option value="client_visible">Client Visible</option>
                <option value="internal">Internal Team Only</option>
                <option value="admin_only">Admin Only</option>
              </select>
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="outline" type="button" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Upload Version
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
