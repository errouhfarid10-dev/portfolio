// Copie durable du classeur dans MongoDB, avec les 20 dernières versions.
import mongoose from 'mongoose';

const Snapshot = mongoose.model('Snapshot', new mongoose.Schema({
  hash: { type: String, required: true },
  baseHash: String, // empreinte du fichier livré avec le code au moment de l'enregistrement
  workbook: { type: Buffer, required: true },
  content: { type: mongoose.Schema.Types.Mixed, required: true },
}, { timestamps: true }));

export const connect = async (uri) => {
  await mongoose.disconnect();
  await mongoose.connect(uri, { dbName: 'portfolio', serverSelectionTimeoutMS: 8000 });
};

export const latest = () => Snapshot.findOne().sort({ createdAt: -1 });

export async function save(doc) {
  await Snapshot.create(doc);
  const old = await Snapshot.find().sort({ createdAt: -1 }).skip(20).select('_id');
  if (old.length) await Snapshot.deleteMany({ _id: { $in: old.map((d) => d._id) } });
}
