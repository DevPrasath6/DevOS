import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import toast, { Toaster } from 'react-hot-toast';
import { Upload, Edit2, Trash2, Plus } from 'lucide-react';

export default function AdminDashboard() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [activeTab, setActiveTab] = useState('home');
  const [isUploading, setIsUploading] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const { register, handleSubmit, reset, setValue, watch } = useForm();

  const imageUrl = watch('image');
  const isSingleton = ['home', 'about', 'contact'].includes(activeTab);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    try {
      const res = await fetch(`/api/data/${activeTab}`);
      if (res.ok) {
        const data = await res.json();
        if (isSingleton) {
          reset(data);
        } else {
          setItems(data);
          reset({});
          setEditingId(null);
        }
      }
    } catch (error) {
      console.error("Failed to fetch data", error);
    }
  };

  const handleLogin = async (data: any) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        setIsAuthenticated(true);
        toast.success('Logged in successfully');
        fetchData();
      } else {
        toast.error('Invalid credentials');
      }
    } catch (error) {
      toast.error('Login failed');
    }
  };

  const onSubmit = async (data: any) => {
    try {
      const url = editingId 
        ? `/api/admin/${activeTab}/${editingId}` 
        : `/api/admin/${activeTab}`;
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (res.ok) {
        toast.success(`${activeTab} saved successfully`);
        fetchData();
      } else {
        toast.error('Failed to save');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    try {
      const res = await fetch(`/api/admin/${activeTab}/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        toast.success('Item deleted');
        fetchData();
      } else {
        toast.error('Failed to delete');
      }
    } catch (error) {
      toast.error('An error occurred');
    }
  };

  const handleEdit = (item: any) => {
    setEditingId(item.id);
    reset(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAddNew = () => {
    setEditingId(null);
    reset({});
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setIsUploading(true);
    const toastId = toast.loading('Uploading image...');
    
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onloadend = async () => {
      try {
        const base64data = (reader.result as string).split(',')[1];
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ image: base64data })
        });
        const data = await res.json();
        
        if (data.url) {
          setValue('image', data.url);
          toast.success('Image uploaded!', { id: toastId });
        } else {
          throw new Error(data.error || 'Upload failed');
        }
      } catch (error) {
        toast.error('Image upload failed', { id: toastId });
      } finally {
        setIsUploading(false);
      }
    };
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-4 font-sans">
        <Toaster position="top-right" />
        <div className="bg-zinc-900 p-8 rounded-xl w-full max-w-md border border-zinc-800 shadow-2xl">
          <h1 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
            <span className="text-blue-500">_</span> Admin Login
          </h1>
          <form onSubmit={handleSubmit(handleLogin)} className="flex flex-col gap-4">
            <div>
              <label className="text-zinc-400 text-sm block mb-1">Username</label>
              <input 
                {...register('username')} 
                className="w-full bg-zinc-950 text-white border border-zinc-800 rounded p-2 outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <div>
              <label className="text-zinc-400 text-sm block mb-1">Password</label>
              <input 
                type="password" 
                {...register('password')} 
                className="w-full bg-zinc-950 text-white border border-zinc-800 rounded p-2 outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded mt-4 transition-colors">
              Authenticate
            </button>
          </form>
        </div>
      </div>
    );
  }

  const renderInput = (name: string, label: string, type = "text", placeholder = "") => (
    <div className="mb-4">
      <label className="text-zinc-400 text-sm block mb-1">{label}</label>
      <input 
        type={type}
        placeholder={placeholder}
        {...register(name)} 
        className="w-full bg-zinc-950 text-white border border-zinc-800 rounded p-2 outline-none focus:border-blue-500 transition-colors"
      />
    </div>
  );

  const renderTextarea = (name: string, label: string, placeholder = "") => (
    <div className="mb-4">
      <label className="text-zinc-400 text-sm block mb-1">{label}</label>
      <textarea 
        rows={4}
        placeholder={placeholder}
        {...register(name)} 
        className="w-full bg-zinc-950 text-white border border-zinc-800 rounded p-2 outline-none focus:border-blue-500 transition-colors"
      />
    </div>
  );

  const renderImageUpload = () => (
    <div className="mb-4">
      <label className="text-zinc-400 text-sm block mb-1">Image</label>
      <div className="flex gap-4 items-start">
        <div className="flex-1">
          <input 
            type="text"
            placeholder="Image URL or upload file"
            {...register('image')} 
            className="w-full bg-zinc-950 text-white border border-zinc-800 rounded p-2 outline-none focus:border-blue-500 transition-colors mb-2"
          />
          <label className="flex items-center justify-center gap-2 w-full bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700 rounded p-2 cursor-pointer transition-colors">
            <Upload size={16} />
            <span>{isUploading ? 'Uploading...' : 'Upload Image (ImgBB)'}</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={isUploading} />
          </label>
        </div>
        {imageUrl && (
          <div className="w-24 h-24 bg-zinc-950 border border-zinc-800 rounded overflow-hidden flex items-center justify-center shrink-0">
            <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-zinc-950 text-white font-sans flex flex-col md:flex-row">
      <Toaster position="top-right" />
      
      {/* Sidebar */}
      <div className="w-full md:w-64 bg-zinc-900 border-r border-zinc-800 p-4 flex flex-col gap-2 shrink-0">
        <h2 className="text-xl font-bold mb-6 px-2 flex items-center gap-2 text-blue-500">
          DevOS Admin
        </h2>
        {['home', 'about', 'projects', 'skills', 'experience', 'certs', 'contact'].map(tab => (
          <button 
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`text-left px-4 py-3 rounded capitalize transition-colors ${activeTab === tab ? 'bg-blue-600 text-white font-medium' : 'hover:bg-zinc-800 text-zinc-400'}`}
          >
            {tab}
          </button>
        ))}
        <div className="mt-auto pt-4 border-t border-zinc-800">
          <button 
            onClick={() => {
              document.cookie = 'admin_token=; Max-Age=0; path=/;';
              setIsAuthenticated(false);
            }}
            className="w-full text-left px-4 py-2 text-red-400 hover:bg-zinc-800 rounded transition-colors"
          >
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-4 md:p-8 overflow-y-auto">
        <div className="max-w-3xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold capitalize">Manage {activeTab}</h1>
            {!isSingleton && (
              <button 
                onClick={handleAddNew}
                className="flex items-center gap-2 bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded transition-colors text-sm"
              >
                <Plus size={16} /> Add New
              </button>
            )}
          </div>
          
          <div className="bg-zinc-900 p-6 md:p-8 rounded-xl border border-zinc-800 shadow-xl mb-8">
            <h2 className="text-xl font-semibold mb-6 text-zinc-300">
              {isSingleton ? 'Edit Details' : (editingId ? 'Edit Item' : 'Create New Item')}
            </h2>
            <form onSubmit={handleSubmit(onSubmit)}>
              
              {activeTab === 'home' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  {renderInput('username', 'Terminal Username', 'text', 'dev')}
                  {renderInput('hostname', 'Terminal Hostname', 'text', 'portfolio')}
                  <div className="md:col-span-2">{renderTextarea('welcomeMessage', 'Welcome Message', 'Welcome to my terminal portfolio...')}</div>
                  <div className="md:col-span-2">{renderTextarea('asciiArt', 'ASCII Art Banner', 'Paste ASCII art here...')}</div>
                  {renderInput('defaultTheme', 'Default Theme (e.g., hacker, matrix)', 'text', 'hacker')}
                </div>
              )}

              {activeTab === 'about' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('fullName', 'Full Name', 'text', 'John Doe')}</div>
                  <div className="md:col-span-2">{renderInput('role', 'Current Role', 'text', 'Full Stack Developer')}</div>
                  <div className="md:col-span-2">{renderTextarea('bio', 'Biography', 'I am a developer who loves...')}</div>
                  {renderInput('location', 'Location', 'text', 'New York, NY')}
                  {renderInput('resumeUrl', 'Resume URL', 'url', 'https://...')}
                  <div className="md:col-span-2">{renderImageUpload()}</div>
                </div>
              )}

              {activeTab === 'contact' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('email', 'Email Address', 'email', 'hello@example.com')}</div>
                  {renderInput('github', 'GitHub Profile', 'url', 'https://github.com/...')}
                  {renderInput('linkedin', 'LinkedIn Profile', 'url', 'https://linkedin.com/in/...')}
                  {renderInput('twitter', 'Twitter/X Profile', 'url', 'https://twitter.com/...')}
                  {renderInput('website', 'Personal Website', 'url', 'https://...')}
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('title', 'Project Title', 'text', 'e.g., DevOS Terminal')}</div>
                  <div className="md:col-span-2">{renderTextarea('description', 'Description', 'Detailed project description...')}</div>
                  {renderInput('tags', 'Tags (comma separated)', 'text', 'React, Next.js, Tailwind')}
                  {renderInput('category', 'Category', 'text', 'Frontend, Full Stack, CLI')}
                  {renderInput('github', 'GitHub URL', 'url', 'https://github.com/...')}
                  {renderInput('live', 'Live Demo URL', 'url', 'https://...')}
                  {renderInput('cloudProvider', 'Cloud Provider', 'text', 'AWS, Vercel, GCP')}
                  {renderInput('order', 'Display Order', 'number', '1')}
                  <div className="md:col-span-2">{renderImageUpload()}</div>
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('title', 'Skill Name', 'text', 'e.g., React')}</div>
                  {renderInput('category', 'Category', 'text', 'Frontend, Backend, DevOps')}
                  {renderInput('percentage', 'Proficiency Percentage (0-100)', 'number', '90')}
                  {renderInput('order', 'Display Order', 'number', '1')}
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('title', 'Role / Job Title', 'text', 'e.g., Senior Frontend Engineer')}</div>
                  <div className="md:col-span-2">{renderInput('company', 'Company Name', 'text', 'Tech Corp Inc.')}</div>
                  <div className="md:col-span-2">{renderTextarea('description', 'Description / Achievements', 'Led a team of 5...')}</div>
                  {renderInput('startDate', 'Start Date', 'text', 'Jan 2021')}
                  {renderInput('endDate', 'End Date', 'text', 'Present')}
                  {renderInput('order', 'Display Order', 'number', '1')}
                </div>
              )}

              {activeTab === 'certs' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6">
                  <div className="md:col-span-2">{renderInput('title', 'Certification Name', 'text', 'e.g., AWS Certified Solutions Architect')}</div>
                  <div className="md:col-span-2">{renderInput('issuer', 'Issuing Organization', 'text', 'Amazon Web Services')}</div>
                  {renderInput('date', 'Issue Date', 'text', 'May 2023')}
                  {renderInput('link', 'Credential URL', 'url', 'https://...')}
                  {renderInput('order', 'Display Order', 'number', '1')}
                  <div className="md:col-span-2">{renderImageUpload()}</div>
                </div>
              )}

              <div className="mt-8 pt-6 border-t border-zinc-800 flex justify-end gap-4">
                {editingId && (
                  <button 
                    type="button" 
                    onClick={handleAddNew}
                    className="bg-zinc-800 hover:bg-zinc-700 text-white font-bold py-3 px-8 rounded-lg transition-colors"
                  >
                    Cancel Edit
                  </button>
                )}
                <button 
                  type="submit" 
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-8 rounded-lg transition-colors shadow-lg shadow-blue-900/20"
                >
                  {editingId ? 'Update' : 'Save'} {activeTab.slice(0, -1)}
                </button>
              </div>
            </form>
          </div>

          {!isSingleton && items.length > 0 && (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-zinc-800">
                <h2 className="text-xl font-semibold text-zinc-300">Existing {activeTab}</h2>
              </div>
              <div className="divide-y divide-zinc-800">
                {items.map((item) => (
                  <div key={item.id} className="p-6 flex items-center justify-between hover:bg-zinc-800/50 transition-colors">
                    <div>
                      <h3 className="font-bold text-lg">{item.title}</h3>
                      <p className="text-zinc-400 text-sm mt-1">
                        {item.description?.substring(0, 60) || item.category || item.company || item.issuer}
                        {item.description?.length > 60 ? '...' : ''}
                      </p>
                    </div>
                    <div className="flex gap-2 shrink-0 ml-4">
                      <button 
                        onClick={() => handleEdit(item)}
                        className="p-2 bg-zinc-800 hover:bg-blue-600/20 hover:text-blue-400 rounded transition-colors"
                        title="Edit"
                      >
                        <Edit2 size={18} />
                      </button>
                      <button 
                        onClick={() => handleDelete(item.id)}
                        className="p-2 bg-zinc-800 hover:bg-red-600/20 hover:text-red-400 rounded transition-colors"
                        title="Delete"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
