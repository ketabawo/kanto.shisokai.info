// 参加申し込みを拒否する人物の判定。実名をソースに残さないよう、
// 正規化(空白除去・小文字化)した氏名のSHA-256ハッシュで照合する
const BLOCKED_NAME_HASHES = new Set([
	'1d2deea91c71c05e1cd77daeebcbf8a98544d971048f643018006372a32bf706',
	'cff9b38b8ddcc35195f0b323937f707b3a7af265affb67bdf2f62bb957ec0500',
	'fa72156f444990e2960374e50a9319c801220d63844d423c9155b9e3cb62a62a',
	'92718b5203c34f7c9c0b8a8e3722a085cc001a727fa0cc35b0d6bafe2ede3a9c',
	'5da1d6623e5d1d09eb719a735333e7bf3f560cfb65d9bb9f603d6b51ecd0dfb1',
	'd6d89167c9f63c5d2b1bdc6573193e8c71eeeeac1c72256cdd3813c3ef96c6f9',
	'89e4b755329e1e8f5241c9ae42439c17b84d34ebb8259449f4768007a6aeb336',
	'beba151ab660799575843f6dfec6f42fbe5310209fd1fc290b1515c8e9130a75',
	'4cec21782f9736b901e6c50da7356502f82ec602c105280835f1da36474afe53',
	'ab352e1d2c717ba1ee5f72a08a6595b59a3eb1695d56c74f838b3cf906decf5f'
]);

const BLOCKED_EMAIL_HASHES = new Set([
	'f1fa2e31bac8c09cdd1ba2f634f374cb6e2f7bc804b5271c2466b78953759dfe'
]);

async function sha256Hex(text: string): Promise<string> {
	const data = new TextEncoder().encode(text);
	const digest = await crypto.subtle.digest('SHA-256', data);
	return Array.from(new Uint8Array(digest))
		.map((b) => b.toString(16).padStart(2, '0'))
		.join('');
}

export async function isBlockedName(rawName: string): Promise<boolean> {
	const normalized = rawName.replace(/\s/g, '').toLowerCase();
	if (!normalized) return false;
	const hash = await sha256Hex(normalized);
	return BLOCKED_NAME_HASHES.has(hash);
}

export async function isBlockedEmail(rawEmail: string): Promise<boolean> {
	const normalized = rawEmail.trim().toLowerCase();
	if (!normalized) return false;
	const hash = await sha256Hex(normalized);
	return BLOCKED_EMAIL_HASHES.has(hash);
}
