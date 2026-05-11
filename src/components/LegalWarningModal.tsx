import React from 'react';

interface LegalWarningModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LegalWarningModal: React.FC<LegalWarningModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-zinc-900 border border-zinc-700 rounded-2xl p-8 max-w-lg w-full shadow-2xl">
        <h2 className="text-2xl font-bold text-white mb-4">Peringatan Hak Cipta</h2>
        <p className="text-zinc-300 mb-6 text-sm leading-relaxed">
          Tools ini adalah kekayaan intelektual milik pengembang. Dilarang keras untuk menjual kembali, memodifikasi, mendistribusikan, atau menyebarluaskan tools ini dalam bentuk apa pun tanpa izin tertulis dari pemilik/pengembang. 
          <br /><br />
          Segala bentuk pelanggaran terhadap ketentuan ini akan ditindak tegas sesuai dengan peraturan perundang-undangan yang berlaku, termasuk namun tidak terbatas pada denda administratif sebesar <strong>Rp25.000.000 (Dua Puluh Lima Juta Rupiah)</strong> dan/atau tuntutan hukum lainnya.
        </p>
        <button
          onClick={onClose}
          className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-black font-bold rounded-lg transition-colors"
        >
          Saya Mengerti dan Setuju
        </button>
      </div>
    </div>
  );
};
