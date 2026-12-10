import type { Report, UserProfile } from "@/types/report";

/** Default demo accounts. */
export const demoWarga: UserProfile = {
  id: "user-warga-1",
  name: "Budi Santoso",
  block: "Gang Melati • RT 03",
  role: "WARGA",
  avatarInitials: "BS",
};

export const demoAdmin: UserProfile = {
  id: "user-admin-1",
  name: "H. Ahmad Fauzi (Ketua RT)",
  block: "Pengurus RT 03 / RW 05",
  role: "ADMIN",
  avatarInitials: "AF",
};

export const demoUsers: UserProfile[] = [demoWarga, demoAdmin];

/**
 * Builds a deterministic list of neighbour IDs so `upvotedBy.length` always
 * matches `upvoteCount` in the demo dataset.
 */
function neighbors(count: number, ids: string[] = []): string[] {
  const voters = [...ids];
  for (let i = 1; voters.length < count; i += 1) {
    const candidate = `tetangga-${i}`;
    if (!voters.includes(candidate)) voters.push(candidate);
  }
  return voters.slice(0, count);
}

export const mockReports: Report[] = [
  {
    id: "report-rt03-001",
    ticketCode: "#RT03-001",
    title: "Lampu PJU gang mati, jalan gelap total",
    category: "Lampu PJU",
    locationDetail: "Gang Melati depan rumah No. 12, RT 03 / RW 05",
    urgency: "Mendesak",
    status: "MENUNGGU",
    description:
      "Lampu PJU di gang sudah mati sekitar lima hari. Warga pulang kerja jadi sulit melihat jalan dan beberapa kali hampir tersandung. Mohon dicek kabel atau fitting-nya, Pak RT.",
    upvoteCount: 12,
    upvotedBy: neighbors(12, ["user-warga-1", "user-warga-2"]),
    authorId: "user-warga-1",
    authorName: "Budi Santoso",
    authorBlock: "Gang Melati • RT 03",
    createdAt: "2026-12-06T11:20:00.000Z",
    updatedAt: "2026-12-06T11:20:00.000Z",
  },
  {
    id: "report-rt03-002",
    ticketCode: "#RT03-002",
    title: "Paving depan mushola ambles, rawan terpeleset",
    category: "Jalan & Paving",
    locationDetail: "Halaman Mushola Al-Hikmah, Gang Kenanga RT 03",
    urgency: "Darurat",
    status: "DIPROSES",
    description:
      "Permukaan paving ambles sekitar 20 cm setelah hujan deras. Anak-anak yang lewat ke mushola berisiko terpeleset, apalagi saat hujan.",
    adminNote:
      "Sudah survei bersama karang taruna. Penambal paving dijadwalkan hari Sabtu; mohon warga sementara hindari jalur tersebut.",
    upvoteCount: 27,
    upvotedBy: neighbors(27, ["user-warga-2", "user-warga-1"]),
    authorId: "user-warga-2",
    authorName: "Siti Rahayu",
    authorBlock: "Gang Kenanga • RT 03",
    createdAt: "2026-12-04T08:45:00.000Z",
    updatedAt: "2026-12-08T14:10:00.000Z",
  },
  {
    id: "report-rt03-003",
    ticketCode: "#RT03-003",
    title: "Selokan tersumbat sampah, air meluap ke gang",
    category: "Saluran Air",
    locationDetail: "Sisi timur Gang Mawar, dekat pos ronda RT 03",
    urgency: "Mendesak",
    status: "SELESAI",
    description:
      "Selokan penuh sampah plastik dan daun sehingga air meluap ke badan gang saat hujan. Genangan sudah mencapai tumit dan bau kurang sedap.",
    adminNote:
      "Selokan telah dibersihkan petugas kebersihan kelurahan pada 7 Desember. Aliran air kembali lancar. Terima kasih atas laporannya.",
    upvoteCount: 18,
    upvotedBy: neighbors(18, ["user-warga-3", "user-warga-1"]),
    authorId: "user-warga-3",
    authorName: "Slamet Riyadi",
    authorBlock: "Gang Mawar • RT 03",
    createdAt: "2026-12-02T15:05:00.000Z",
    updatedAt: "2026-12-07T09:30:00.000Z",
  },
  {
    id: "report-rt03-004",
    ticketCode: "#RT03-004",
    title: "Bak sampah komunal penuh dan bau menyengat",
    category: "Kebersihan",
    locationDetail: "Depan warung Bu Sari, Gang Melati RT 03",
    urgency: "Normal",
    status: "MENUNGGU",
    description:
      "Bak sampah sudah overflow dua hari dan belum diangkat. Sampah berserakan ke trotoar dan menimbulkan bau, mohon koordinasi dengan petugas kebersihan kelurahan.",
    upvoteCount: 6,
    upvotedBy: neighbors(6, ["user-warga-4", "user-warga-1"]),
    authorId: "user-warga-4",
    authorName: "Dewi Anggraini",
    authorBlock: "Gang Melati • RT 03",
    createdAt: "2026-12-09T06:50:00.000Z",
    updatedAt: "2026-12-09T06:50:00.000Z",
  },
  {
    id: "report-rt03-005",
    ticketCode: "#RT03-005",
    title: "Cermin tikungan gang pecah",
    category: "Keamanan",
    locationDetail: "Tikungan tajam Gang Kenanga dekat No. 21, RT 03",
    urgency: "Darurat",
    status: "DIPROSES",
    description:
      "Cermin di tikungan pecah sehingga pengendara motor tidak bisa melihat kendaraan dari arah seberang. Sudah hampir terjadi tabrakan dua kali.",
    adminNote:
      "Cermin pengganti sudah dipesan dan akan dipasang tim perbaikan RT awal pekan depan. Mohon tetap berhati-hati di tikungan ini.",
    upvoteCount: 21,
    upvotedBy: neighbors(21, ["user-warga-5", "user-warga-1"]),
    authorId: "user-warga-5",
    authorName: "Rizky Pratama",
    authorBlock: "Gang Kenanga • RT 03",
    createdAt: "2026-12-05T17:35:00.000Z",
    updatedAt: "2026-12-09T10:15:00.000Z",
  },
  {
    id: "report-rt03-006",
    ticketCode: "#RT03-006",
    title: "Portal pos ronda rusak, tidak bisa dikunci",
    category: "Keamanan",
    locationDetail: "Pos ronda RT 03, Gang Mawar",
    urgency: "Mendesak",
    status: "SELESAI",
    description:
      "Portal pembatas gang rusak dan tidak bisa dikunci, sehingga akses masuk tidak terkontrol saat ronda malam.",
    adminNote:
      "Engsel dan kunci portal sudah diganti pada 8 Desember. Pos ronda kembali berfungsi normal.",
    upvoteCount: 15,
    upvotedBy: neighbors(15, ["user-admin-1", "user-warga-1"]),
    authorId: "user-admin-1",
    authorName: "H. Ahmad Fauzi (Ketua RT)",
    authorBlock: "Pengurus RT 03 / RW 05",
    createdAt: "2026-12-01T13:00:00.000Z",
    updatedAt: "2026-12-08T16:40:00.000Z",
  },
];
