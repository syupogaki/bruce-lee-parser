import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { supabase } from './supabaseClient';
import { Eye, Heart, Euro, Calendar, ArrowLeft, Download, Image as ImageIcon } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function ListingDetail() {
  const { id } = useParams();
  const [listing, setListing] = useState(null);
  const [snapshots, setSnapshots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const { data: l } = await supabase.from('marktplaats_listings').select('*').eq('id', id).single();
      if (l) {
        setListing(l);
        if (l.image_urls && l.image_urls.length > 0) setActiveImg(0);
      }
      const { data: s } = await supabase
        .from('marktplaats_snapshots')
        .select('*')
        .eq('listing_id', id)
        .order('recorded_at', { ascending: true });
      setSnapshots(s || []);
      setLoading(false);
    };
    fetchData();
  }, [id]);

  const downloadZip = async () => {
    if (!listing) return;
    const zip = new JSZip();
    const folder = zip.folder("images");
    const imgs = listing.image_urls || (listing.image_url ? [listing.image_url] : []);
    for (let i = 0; i < imgs.length; i++) {
      try {
        const proxied = `https://images.weserv.nl/?url=${encodeURIComponent(imgs[i])}`;
        const res = await fetch(proxied);
        const blob = await res.blob();
        folder.file(`image_${i + 1}.jpg`, blob);
      } catch (e) {
        console.error("Ошибка загрузки", imgs[i]);
      }
    }
    const info = `Название: ${listing.title}\nЦена: ${listing.price_cents ? listing.price_cents / 100 + ' EUR' : '—'}\nКатегория: ${listing.category_l1}\nОписание: ${listing.description}\nURL: ${listing.url}`;
    zip.file("info.txt", info);
    const content = await zip.generateAsync({ type: "blob" });
    saveAs(content, `${listing.title.slice(0, 20)}.zip`);
  };

  if (loading) return <div className="min-h-screen bg-[#0a0908] text-gray-400 p-8 text-center">Загрузка...</div>;
  if (!listing) return (
    <div className="min-h-screen bg-[#0a0908] text-gray-400 p-8 text-center">
      Объявление не найдено. <Link to="/" className="text-blue-400 underline">Вернуться</Link>
    </div>
  );

  const images = listing.image_urls || (listing.image_url ? [listing.image_url] : []);

  return (
    <div className="min-h-screen bg-[#0a0908] text-gray-300 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-6">
          <Link to="/" className="flex items-center gap-2 text-blue-400 hover:underline"><ArrowLeft size={16} /> Назад к списку</Link>
          <button onClick={downloadZip} className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition">
            <Download size={16} /> Скачать ZIP
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <div className="h-96 bg-[#141414] rounded-xl overflow-hidden border border-[#222] relative flex items-center justify-center mb-3">
              {images.length > 0 ? (
                <img src={images[activeImg]} alt="" className="w-full h-full object-contain" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              ) : (
                <div className="text-gray-600 flex flex-col items-center"><ImageIcon size={48} className="mb-2"/> Без фото</div>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2">
                {images.map((img, i) => (
                  <div
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`h-16 w-16 shrink-0 rounded-lg cursor-pointer border-2 ${activeImg === i ? 'border-blue-500' : 'border-[#222] opacity-60 hover:opacity-100'}`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover rounded-md" />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4">
            <h1 className="text-2xl font-bold text-white">{listing.title}</h1>
            <div className="flex items-center gap-4 text-lg font-semibold text-blue-400">
              <span><Euro size={20} className="inline mr-1 mb-1"/>{listing.price_cents ? (listing.price_cents / 100).toFixed(2) : '—'}</span>
            </div>
            <div className="flex gap-4 text-sm text-gray-400">
              <span className="flex items-center gap-1"><Eye size={16}/> {listing.views_count || 0}</span>
              <span className="flex items-center gap-1"><Heart size={16}/> {listing.favorites_count || 0}</span>
              <span className="flex items-center gap-1"><Calendar size={16}/> {listing.publication_date || '—'}</span>
            </div>
            <div className="bg-[#141414] border border-[#222] rounded-xl p-4 mt-2">
              <h3 className="text-white font-medium mb-2">Описание</h3>
              <p className="text-sm whitespace-pre-wrap text-gray-400">{listing.description || 'Описание отсутствует.'}</p>
            </div>
            {listing.seller_name && (
              <div className="text-sm text-gray-400">Продавец: <span className="text-white">{listing.seller_name}</span></div>
            )}
          </div>
        </div>

        {snapshots.length > 0 && (
          <div className="mt-10 bg-[#141414] border border-[#222] rounded-xl p-6">
            <h3 className="text-white text-lg font-medium mb-4">История изменения цен</h3>
            <ul className="space-y-2 text-sm">
              {snapshots.map(s => (
                <li key={s.id} className="flex justify-between border-b border-[#222] pb-2">
                  <span className="text-gray-400">{new Date(s.recorded_at).toLocaleString('ru-RU')}</span>
                  <span className="text-white font-semibold">{s.price_cents ? `${(s.price_cents / 100).toFixed(2)} €` : '—'}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
