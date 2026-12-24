// =========================================================================
// CMU-CS 376 – 98 TRẮC NGHIỆM + 20 TRẢ LỜI NGẮN + 4 TỰ LUẬN
// =========================================================================

const QUIZ_BANK = [
  // ---------- PHẦN I: MẬT MÃ HỌC CỔ ĐIỂN, ĐỐI XỨNG & BẤT ĐỐI XỨNG (1–46) ----------
  { id: 1, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The three concepts that form what is often referred to as the CIA triad are ___.", options: ["confidentiality, integrity and availability", "communication, integrity and authentication", "confidentiality, integrity, access control", "communication, information and authenticity"], answer: 0, explain: "CIA triad = Confidentiality (bảo mật), Integrity (toàn vẹn), Availability (sẵn sàng)." },
  { id: 2, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A loss of ___ is the unauthorized disclosure of information.", options: ["authenticity", "confidentiality", "reliability", "integrity"], answer: 1, explain: "Mất tính bảo mật (confidentiality) là việc tiết lộ thông tin trái phép." },
  { id: 3, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ is the protection of transmitted data from passive attacks.", options: ["Access control", "Data control", "Nonrepudiation", "Confidentiality"], answer: 3, explain: "Confidentiality bảo vệ dữ liệu truyền khỏi các tấn công thụ động (nghe lén)." },
  { id: 4, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The protection of the information that might be derived from the observation of traffic flows is ___.", options: ["connectionless confidentiality", "connection confidentiality", "traffic-flow confidentiality", "selective-field confidentiality"], answer: 2, explain: "Traffic-flow confidentiality bảo vệ thông tin suy ra từ việc quan sát luồng lưu lượng." },
  { id: 5, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Verifying that users are who they say they are and that each input arriving at the system came from a trusted source is ___.", options: ["authenticity", "credibility", "accountability", "integrity"], answer: 0, explain: "Authenticity (tính xác thực) xác minh danh tính người dùng và nguồn gốc đáng tin cậy." },
  { id: 6, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A(n) ___ service is one that protects a system to ensure its availability and addresses the security concerns raised by denial-of-service attacks.", options: ["replay", "availability", "masquerade", "integrity"], answer: 1, explain: "Availability service đảm bảo hệ thống sẵn sàng và chống tấn công từ chối dịch vụ (DoS)." },
  { id: 7, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A(n) ___ is a potential for violation of security, which exists when there is a circumstance, capability, action, or event that could breach security and cause harm.", options: ["threat", "attack", "risk", "attack vector"], answer: 0, explain: "Threat (mối đe dọa) là nguy cơ tiềm ẩn gây vi phạm an ninh." },
  { id: 8, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ is any action that compromises the security of information owned by an organization.", options: ["security attack", "security service", "security alert", "security mechanism"], answer: 0, explain: "Security attack (tấn công bảo mật) là mọi hành động xâm phạm an ninh thông tin." },
  { id: 9, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ threats exploit service flaws in computers to inhibit use by legitimate users.", options: ["Information access", "Reliability", "Passive", "Service"], answer: 3, explain: "Service threats khai thác lỗ hổng dịch vụ để ngăn người dùng hợp lệ sử dụng." },
  { id: 10, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ takes place when one entity pretends to be a different entity.", options: ["replay", "masquerade", "service denial", "passive attack"], answer: 1, explain: "Masquerade (giả mạo) xảy ra khi một thực thể giả danh thực thể khác." },
  { id: 11, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The readable message or data that is fed into the algorithm as input is the ___.", options: ["ciphertext", "exchange", "plaintext", "encryption"], answer: 2, explain: "Plaintext (bản rõ) là dữ liệu đầu vào đọc được trước khi mã hóa." },
  { id: 12, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "An original intelligible message fed into the algorithm as input is known as ___ while the coded message produced as output is called the ___.", options: ["decryption, encryption", "plaintext, ciphertext", "deciphering, enciphering", "cipher, plaintext"], answer: 1, explain: "Đầu vào là plaintext (bản rõ), đầu ra sau mã hóa là ciphertext (bản mã)." },
  { id: 13, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Restoring the plaintext from the ciphertext is ___.", options: ["deciphering", "transposition", "steganography", "encryption"], answer: 0, explain: "Deciphering (giải mã) là khôi phục plaintext từ ciphertext." },
  { id: 14, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The ___ takes the ciphertext and the secret key and produces the original plaintext. It is essentially the encryption algorithm run in reverse.", options: ["Voronoi algorithm", "decryption algorithm", "cryptanalysis", "diagram algorithm"], answer: 1, explain: "Decryption algorithm chạy ngược quá trình mã hóa để thu lại bản rõ." },
  { id: 15, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The plaintext is recovered from the ciphertext using the paired key and a ___.", options: ["digital signature", "recovery encryption", "decryption algorithm", "encryption algorithm"], answer: 2, explain: "Dùng khóa tương ứng và thuật toán giải mã (decryption algorithm)." },
  { id: 16, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "If both sender and receiver use the same key, the system is referred to as:", options: ["public-key encryption", "two-key", "asymmetric", "conventional encryption"], answer: 3, explain: "Conventional encryption (mã hóa cổ điển / đối xứng) dùng chung 1 khóa." },
  { id: 17, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The key used in symmetric encryption is referred to as a ___ key.", options: ["public", "secret", "private", "decryption"], answer: 1, explain: "Mã hóa đối xứng sử dụng secret key (khóa bí mật)." },
  { id: 18, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ techniques map plaintext elements (characters, bits) into ciphertext elements.", options: ["Transposition", "Substitution", "Traditional", "Symmetric"], answer: 1, explain: "Substitution (thay thế) ánh xạ từng phần tử bản rõ sang phần tử bản mã." },
  { id: 19, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ is when each plaintext element or group of elements is uniquely replaced by a corresponding ciphertext element or group of elements.", options: ["Substitution", "Diffusion", "Streaming", "Permutation"], answer: 0, explain: "Định nghĩa kỹ thuật thay thế (Substitution)." },
  { id: 20, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A technique referred to as a ___ is a mapping achieved by performing some sort of permutation on the plaintext letters.", options: ["transposition cipher", "polyalphabetic cipher", "Caesar cipher", "monoalphabetic cipher"], answer: 0, explain: "Transposition cipher (mật mã hoán vị) thay đổi thứ tự vị trí ký tự." },
  { id: 21, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A sequence of plaintext elements is replaced by a ___ of that sequence which means that no elements are added, deleted or replaced...", options: ["permutation", "diffusion", "stream", "substitution"], answer: 0, explain: "Permutation (hoán vị) chỉ đảo vị trí, không thêm/xóa/thay thế phần tử." },
  { id: 22, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A way to improve on the simple monoalphabetic technique is to use different monoalphabetic substitutions as one proceeds through the plaintext message. The general name is ___.", options: ["rail fence cipher", "cryptanalysis", "polyalphabetic substitution cipher", "polyanalysis cipher"], answer: 2, explain: "Polyalphabetic substitution cipher (thay thế đa bảng chữ cái)." },
  { id: 23, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ refer to common two-letter combinations in the English language.", options: ["Streaming", "Transposition", "Diagrams", "Polyalphabetic cipher"], answer: 2, explain: "Diagrams / Digrams là các cặp hai chữ cái phổ biến (như TH, HE, IN...)." },
  { id: 24, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The methods of ___ conceal the existence of the message in a graphic image.", options: ["steganography", "decryptology", "cryptology", "cryptograph"], answer: 0, explain: "Steganography (kỹ thuật giấu tin) che giấu sự tồn tại của thông điệp." },
  { id: 25, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Techniques used for deciphering a message without any knowledge of the enciphering details is ___.", options: ["blind deciphering", "steganography", "cryptanalysis", "transposition"], answer: 2, explain: "Cryptanalysis (thám mã) là phá mã không biết trước khóa." },
  { id: 26, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ attacks exploit the characteristics of the algorithm to attempt to deduce a specific plaintext or to deduce the key being used.", options: ["Brute-force", "Cryptanalytic", "Block cipher", "Transposition"], answer: 1, explain: "Cryptanalytic attacks khai thác đặc điểm toán học/cấu trúc của thuật toán." },
  { id: 27, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ attack involves trying every possible key until an intelligible translation of the ciphertext is obtained.", options: ["brute-force", "Caesar attack", "ciphertext only", "chosen plaintext"], answer: 0, explain: "Brute-force (tấn công vét cạn) thử lần lượt mọi khóa có thể." },
  { id: 28, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The ___ attack is the easiest to defend against because the opponent has the least amount of information to work with.", options: ["ciphertext-only", "chosen ciphertext", "known plaintext", "chosen plaintext"], answer: 0, explain: "Ciphertext-only là dễ phòng thủ nhất vì kẻ tấn công chỉ có bản mã." },
  { id: 29, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "___ depend on the running time of the decryption algorithm.", options: ["Mathematical attacks", "Timing attacks", "Chosen ciphertext attacks", "Brute-force attacks"], answer: 1, explain: "Timing attacks đo thời gian chạy của thuật toán giải mã." },
  { id: 30, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Key sizes of ___ or less are now considered to be inadequate.", options: ["128 bits", "32 bits", "16 bits", "64 bits"], answer: 3, explain: "Kích thước khóa 64 bit trở xuống hiện nay được coi là không đủ an toàn." },
  { id: 31, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ cipher is one in which a block of plaintext is treated as a whole and used to produce a ciphertext block of equal length.", options: ["bit", "product", "stream", "block"], answer: 3, explain: "Block cipher (mã khối) xử lý nguyên một khối bản rõ cùng lúc." },
  { id: 32, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ cipher is one that encrypts a digital data stream one bit or one byte at a time.", options: ["product", "block", "key", "stream"], answer: 3, explain: "Stream cipher (mã dòng) mã hóa từng bit hoặc từng byte." },
  { id: 33, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The vast majority of network-based symmetric cryptographic applications make use of ___ ciphers.", options: ["linear", "block", "permutation", "stream"], answer: 1, explain: "Đa số ứng dụng mật mã đối xứng trên mạng dùng block cipher (như AES)." },
  { id: 34, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Allowing for the maximum number of possible encryption mappings from the plaintext block is referred to by Feistel as the ___.", options: ["ideal substitution cipher", "round function", "ideal block cipher", "diffusion cipher"], answer: 2, explain: "Ideal block cipher là khái niệm Feistel đưa ra cho ánh xạ tối đa." },
  { id: 35, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Feistel proposed that we can approximate the ideal block cipher by utilizing the concept of a ___ cipher.", options: ["linear", "permutation", "differential", "product"], answer: 3, explain: "Product cipher kết hợp tuần tự nhiều phép mã đơn giản để tăng độ mạnh." },
  { id: 36, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "DES exhibits the classic ___ block cipher structure, which consists of a number of identical rounds of processing.", options: ["Feistel", "SAC", "Shannon", "Rendell"], answer: 0, explain: "DES sử dụng cấu trúc Feistel cổ điển (16 vòng)." },
  { id: 37, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The function F provides the element of ___ in a Feistel cipher.", options: ["clarification", "alignment", "confusion", "stability"], answer: 2, explain: "Hàm F tạo ra tính confusion (xáo trộn/nhiễu loạn) trong mạng Feistel." },
  { id: 38, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The greater the number of rounds, the ___ it is to perform cryptanalysis.", options: ["easier", "less difficult", "equally difficult", "harder"], answer: 3, explain: "Càng nhiều vòng (rounds) thì thám mã càng khó hơn (harder)." },
  { id: 39, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "One of the most intense areas of research in the field of symmetric block ciphers is ___ design.", options: ["S-box", "F-box", "E-box", "D-box"], answer: 0, explain: "Thiết kế S-box (hộp thế) là trọng tâm nghiên cứu của mã khối đối xứng." },
  { id: 40, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The criteria used in the design of the ___ focused on the design of the S-boxes and on the P function that takes the output of the S-boxes.", options: ["Avalanche Attack", "Data Encryption Standard", "Product Cipher", "Substitution Key"], answer: 1, explain: "Tiêu chí thiết kế DES (Data Encryption Standard)." },
  { id: 41, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "The Nyberg approach that is more or less a manual approach with only simple mathematics to support it is ___.", options: ["human-made", "random", "math-made", "random with testing"], answer: 0, explain: "Phương pháp human-made (thủ công) của Nyberg." },
  { id: 42, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Mister and Adams proposed that all linear combinations of S-box columns should be ___.", options: ["horizontal functions", "angular functions", "bent functions", "vertical functions"], answer: 2, explain: "Bent functions là lớp hàm Boolean có độ phi tuyến cao." },
  { id: 43, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "We define the ___ of an algorithm to be f(n) if execution takes at most f(n) steps.", options: ["time complexity", "one-way function", "timing attack", "OAEP"], answer: 0, explain: "Time complexity (độ phức tạp thời gian) đo hiệu quả thuật toán." },
  { id: 44, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Public-key encryption is also known as ___.", options: ["digital-key encryption", "asymmetric encryption", "one-way time exchange encryption", "optimal-key encryption"], answer: 1, explain: "Mã hóa khóa công khai còn gọi là asymmetric encryption (mã hóa bất đối xứng)." },
  { id: 45, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "Asymmetric encryption is also known as ___.", options: ["public-key encryption", "private-key encryption", "optimal encryption", "digital-key encryption"], answer: 0, explain: "Asymmetric encryption = Public-key encryption." },
  { id: 46, topic: "crypto", topicName: "Mật mã học cổ điển & đối xứng", q: "A ___ is a cryptographic algorithm that uses two related keys, a public key, and a private key.", options: ["Private Key (Symmetric) Cryptographic Algorithm", "Key Exchange Cryptographic Algorithm", "Public Key (Asymmetric) Cryptographic Algorithm", "RSA Digital Cryptographic Algorithm"], answer: 2, explain: "Thuật toán bất đối xứng (Public Key / Asymmetric) dùng cặp 2 khóa liên quan." },

  // ---------- PHẦN II: RSA, CHỮ KÝ SỐ & IPSEC / VPN (47–67) ----------
  { id: 47, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "___ are two related keys, a public key and a private key that are used to perform complementary operations.", options: ["Asymmetric keys", "Key exchanges", "Symmetric keys", "Cipher keys"], answer: 0, explain: "Asymmetric keys gồm khóa công khai và khóa bí mật." },
  { id: 48, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "A public-key encryption scheme has ___ ingredients.", options: ["six", "four", "eight", "two"], answer: 0, explain: "6 thành phần: Plaintext, Encryption alg, Public key, Private key, Ciphertext, Decryption alg." },
  { id: 49, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Public-key algorithms are based on ___.", options: ["permutation", "mathematical functions", "substitution", "symmetry"], answer: 1, explain: "Các thuật toán bất đối xứng dựa trên hàm toán học (không phải thay thế/hoán vị)." },
  { id: 50, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Asymmetric encryption can be used for ___.", options: ["both confidentiality and authentication", "neither confidentiality nor authentication", "confidentiality", "authentication"], answer: 0, explain: "Có thể dùng cho cả bảo mật (mã hóa bằng PU) và xác thực (ký bằng PR)." },
  { id: 51, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "The most widely used public-key cryptosystem is ___.", options: ["optimal asymmetric encryption", "asymmetric encryption", "RSA", "DES"], answer: 2, explain: "RSA là hệ mật khóa công khai phổ biến nhất." },
  { id: 52, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Two issues to consider with the computation required to use RSA are encryption/decryption and ___.", options: ["time complexity", "trap-door one-way functions", "key generation", "asymmetric encryption padding"], answer: 2, explain: "Hai vấn đề tính toán của RSA: mã hóa/giải mã và sinh khóa (key generation)." },
  { id: 53, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Data appended to, or a cryptographic transformation of, a data unit that allows a recipient to prove the source and integrity is a(n) ___.", options: ["security audit trail", "digital signature", "encipherment", "authentication exchange"], answer: 1, explain: "Chữ ký số (digital signature) chứng minh nguồn gốc, toàn vẹn và chống chối bỏ." },
  { id: 54, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "The ___ indicates that the subscriber identified in the certificate has sole control and access to the private key.", options: ["OAEP", "Public Key Certificate", "Digital Signature", "PKI"], answer: 1, explain: "Public Key Certificate (chứng thư số khóa công khai)." },
  { id: 55, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Which IPsec security protocol should be used when confidentiality is required?", options: ["MD5", "PSK", "AH", "ESP"], answer: 3, explain: "ESP (Encapsulating Security Payload) hỗ trợ mã hóa đảm bảo tính bảo mật." },
  { id: 56, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "___ consists of an encapsulating header and trailer used to provide encryption or combined encryption/authentication (RFC 4303).", options: ["SPI", "ESP", "ISA", "IPsec"], answer: 1, explain: "ESP được chuẩn hóa trong RFC 4303." },
  { id: 57, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Which technology is a primary method that IPsec uses to implement data integrity?", options: ["MD5", "AES", "RSA", "DH"], answer: 0, explain: "MD5 (hoặc SHA) là hàm băm dùng để kiểm tra toàn vẹn dữ liệu trong IPsec." },
  { id: 58, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Which component of VPN technology ensures that data is unaltered between the sender and recipient?", options: ["encryption", "authentication", "key exchange", "data integrity"], answer: 3, explain: "Data integrity đảm bảo dữ liệu không bị sửa đổi trên đường truyền." },
  { id: 59, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Authentication applied to the entire original IP packet is ___.", options: ["security mode", "cipher mode", "tunnel mode", "transport mode"], answer: 2, explain: "Tunnel mode bảo vệ toàn bộ gói tin IP gốc (gồm cả IP header cũ)." },
  { id: 60, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Authentication applied to all of the packet except for the IP header is ___.", options: ["tunnel mode", "transport mode", "association mode", "security mode"], answer: 1, explain: "Transport mode chỉ bảo vệ payload, giữ nguyên IP header gốc." },
  { id: 61, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "What are the source and destination addresses used for an encrypted IPsec packet?", options: ["Original sender and receiver IP addresses", "Original sender's and outbound VPN gateway's addresses", "Sending and receiving VPN gateways", "Sending VPN gateway and original destination address"], answer: 2, explain: "Trong Tunnel mode, IP nguồn/đích ngoài cùng là của hai VPN gateway." },
  { id: 62, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "The ___ payload allows peers to identify packet flows for processing by IPsec services.", options: ["Configuration", "Vendor ID", "Traffic Selector", "Extensible Authentication Protocol"], answer: 2, explain: "Traffic Selector định danh luồng gói tin cần đi qua IPsec." },
  { id: 63, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "What method is used to allow two VPN peers to establish shared secret keys over an untrusted network?", options: ["AES", "SHA", "RSA", "DH"], answer: 3, explain: "Diffie-Hellman (DH) dùng để trao đổi khóa bí mật chung qua mạng không tin cậy." },
  { id: 64, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Which phase is used for private management traffic between the two VPN peers?", options: ["IPsec", "IKE Phase 1", "IKE Phase 2", "IKE Phase 3"], answer: 1, explain: "IKE Phase 1 thiết lập kênh quản lý bảo mật (ISAKMP SA) giữa hai VPN peer." },
  { id: 65, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Which of the following are negotiated during IKE Phase 1? (Đề gốc chọn cả 4; ưu tiên D nếu chỉ chọn 1)", options: ["Hashing", "DH group", "Encryption", "Authentication method"], answer: 3, explain: "IKE Phase 1 thương lượng HAGLE: Hashing, Authentication, DH Group, Lifetime, Encryption." },
  { id: 66, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "What are the two main methods for authenticating a peer as the last step of IKE Phase 1? (Choose all that apply)", options: ["RSA signatures & PSK (pre-shared key)", "Only DH Group 2", "TCP three-way handshake", "Only PSK"], answer: 0, explain: "Hai phương thức chính là RSA signatures (dùng chứng thư số) và Pre-shared key (PSK)." },
  { id: 67, topic: "vpn", topicName: "RSA, Chữ ký số & IPsec/VPN", q: "Three reasons an organization might implement a Cisco VPN instead of point-to-point WAN links?", options: ["reduced cost, increased security, scalability", "better throughput, reduced latency, broadband incompatibility", "only reduced latency and cost", "increased latency, lower cost, less security"], answer: 0, explain: "3 lợi ích chính của VPN: giảm chi phí (reduced cost), tăng bảo mật (increased security), dễ mở rộng (scalability)." },

  // ---------- PHẦN III: QUẢN TRỊ AN NINH MẠNG CISCO (68–98) ----------
  { id: 68, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which identification number is valid for an extended ACL?", options: ["1", "64", "99", "100"], answer: 3, explain: "Extended ACL dùng dải số 100–199 (và 2000–2699). 1–99 là Standard ACL." },
  { id: 69, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "On which options are standard access lists based?", options: ["destination address and wildcard mask", "destination address and subnet mask", "source address and subnet mask", "source address and wildcard mask"], answer: 3, explain: "Standard ACL chỉ lọc dựa trên địa chỉ IP nguồn và wildcard mask." },
  { id: 70, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "What three pieces of information can be used in an extended access list to filter traffic?", options: ["protocol, TCP/UDP ports, source & destination IP", "VLAN number, MAC address, protocol", "switch port number, VLAN number, destination IP", "MAC address, TCP/UDP ports, VLAN"], answer: 0, explain: "Extended ACL lọc theo: protocol, IP nguồn/đích và cổng TCP/UDP." },
  { id: 71, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which statement about named ACLs is true?", options: ["They support standard and extended ACLs.", "They filter usernames and passwords for Telnet/SSH.", "They filter Layer 7 traffic.", "They support standard ACLs only."], answer: 0, explain: "Named ACL hỗ trợ cả Standard và Extended ACL." },
  { id: 72, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which two keywords can be substituted for access list wildcards while configuring ACLs?", options: ["all & range", "any & host", "host & subnet", "any & subnet"], answer: 1, explain: "any thay cho 0.0.0.0 255.255.255.255; host thay cho 0.0.0.0." },
  { id: 73, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "The company internetwork is subnetted using /29. Which wildcard mask matches an entire /29 subnetwork?", options: ["255.255.255.224", "255.255.255.248", "0.0.0.7", "0.0.0.3"], answer: 2, explain: "/29 = 255.255.255.248 → wildcard = 255.255.255.255 - 255.255.255.248 = 0.0.0.7." },
  { id: 74, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Allow traffic from 192.168.146.0, .147.0, .148.0, and .149.0 only. Which two ACL statements are best?", options: ["permit ip 192.168.146.0 0.0.1.255 & 192.168.148.0 0.0.1.255", "permit ip 192.168.147.0 0.0.255.255 & 192.168.149.0 0.0.255.255", "permit ip 192.168.146.0 0.0.0.255 & 192.168.146.0 255.255.255.0", "permit ip 192.168.146.0 0.0.3.255"], answer: 0, explain: "146–147 gom bằng 192.168.146.0 0.0.1.255; 148–149 gom bằng 192.168.148.0 0.0.1.255." },
  { id: 75, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "When are packets processed by an inbound access list?", options: ["before they are routed to an outbound interface", "after they are routed to an outbound interface", "before and after they are routed", "after routing, before outbound queue"], answer: 0, explain: "Inbound ACL xử lý gói tin trước khi định tuyến (routing) ra cổng đích." },
  { id: 76, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which command helps verify which interfaces are affected by an ACL?", options: ["show ip access-lists", "show access-lists", "show interface", "show ip interface"], answer: 3, explain: "show ip interface hiển thị ACL nào đang gắn vào interface theo chiều in/out." },
  { id: 77, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "show access-lists shows: 10 deny tcp any any time-range nonworkhours (active), 20 permit ... (inactive). Most likely reason for lost connectivity?", options: ["The permit all ACL entry on R1 is inactive.", "The ACL of R1 is misconfigured.", "A deny all ACL entry is currently active on R1.", "An implicit deny is causing R1 to block traffic."], answer: 2, explain: "Dòng 10 deny tcp any any đang ở trạng thái (active)." },
  { id: 78, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "How does service password-encryption provide additional security?", options: ["encrypts all passwords passing through the router", "encrypts passwords in the plain text configuration file", "requires entry of encrypted passwords for access", "configures an MD5 key for routing protocols"], answer: 1, explain: "Mã hóa các mật khẩu dạng plain text trong file cấu hình (running-config)." },
  { id: 79, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which protocol should be used to establish a secure terminal connection to a remote network device?", options: ["ARP", "SSH", "Telnet", "SNMPv1"], answer: 1, explain: "SSH mã hóa toàn bộ phiên kết nối điều khiển từ xa (thay cho Telnet)." },
  { id: 80, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which command permits SSH or Telnet access to a Cisco switch on vty lines?", options: ["transport output all", "transport preferred all", "transport type all", "transport input all"], answer: 3, explain: "Lệnh transport input all (hoặc transport input ssh) trên line vty." },
  { id: 81, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which command saves dynamically learned MAC addresses into the config as they connect?", options: ["switchport port-security", "switchport port-security mac-address sticky", "switchport port-security maximum 10", "switchport mode access"], answer: 1, explain: "Tham số sticky tự động ghi MAC học được vào running-config." },
  { id: 82, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Action resulting from: switchport port-security & switchport port-security mac-address sticky?", options: ["Saved in startup-configuration", "Saved in running-configuration", "Saved in VLAN database", "Static MAC saved in startup-config"], answer: 1, explain: "Địa chỉ MAC học động sẽ được lưu vào running-configuration." },
  { id: 83, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which two statements are true about port security on a switch?", options: ["Applies to dynamic access ports & EtherChannels", "Max dynamic MAC learning & sticky adds to running-config", "Voice VLAN cannot use sticky MAC", "Only static MAC works"], answer: 1, explain: "Port security giới hạn số MAC học động và sticky lưu MAC đó vào running-config." },
  { id: 84, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "What Cisco Catalyst switch feature defines ports as trusted for DHCP server connections?", options: ["DHCP snooping", "port security", "802.1x", "private VLANs"], answer: 0, explain: "DHCP snooping phân loại cổng trusted (nối DHCP server) và untrusted." },
  { id: 85, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which feature validates address requests and filters out invalid DHCP messages?", options: ["IP Source Guard", "port security", "DHCP snooping", "dynamic ARP inspection"], answer: 2, explain: "DHCP snooping xác thực yêu cầu và lọc các thông điệp DHCP giả mạo." },
  { id: 86, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Where does a switch maintain DHCP snooping information?", options: ["in the MAC address table", "in the CAM table", "in the DHCP binding database", "in the VLAN database"], answer: 2, explain: "Thông tin IP–MAC–Port–VLAN được lưu trong DHCP binding database." },
  { id: 87, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which feature monitors traffic on a switch by replicating it to another port(s) on the same switch?", options: ["copy run start", "traceroute", "ICMP Echo IP SLA", "SPAN"], answer: 3, explain: "SPAN (Switched Port Analyzer / Port Mirroring) sao chép lưu lượng để giám sát." },
  { id: 88, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "What are three valid reasons to assign ports to VLANs on a switch?", options: ["isolate broadcast, group hosts by function, increase security", "increase collision domain, easier VTP, more devices", "replace firewalls, lower latency, encrypt data", "assign static MAC, disable STP, enable Telnet"], answer: 0, explain: "VLAN giúp cô lập broadcast, gom nhóm theo chức năng và tăng bảo mật." },
  { id: 89, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "What three features can protect the data plane?", options: ["ACLs, antispoofing, DHCP-snooping", "QoS, IPS, routing", "policing, QoS, HTTP", "VLAN, VTP, STP"], answer: 0, explain: "Bảo vệ data plane: ACLs, antispoofing (IP Source Guard/DAI), DHCP-snooping." },
  { id: 90, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which IEEE mechanism authenticates devices when they attempt to connect to a local network?", options: ["802.1x", "802.11", "802.2x", "802.3x"], answer: 0, explain: "IEEE 802.1X kiểm soát truy cập mạng dựa trên cổng (port-based authentication)." },
  { id: 91, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "WLAN setup requiring >=128-bit encryption while keeping 802.11n speeds?", options: ["Static WEP", "WPA-TKIP", "WPA2-AES", "CKIP"], answer: 2, explain: "WPA2-AES (CCMP) đáp ứng mã hóa mạnh và duy trì tốc độ cao chuẩn 802.11n." },
  { id: 92, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Valid Layer 2 security policy for 802.11ac enhanced speeds? (Đề gốc chọn WPA2-AES và OPEN)", options: ["WPA2 (TKIP)", "WPA (AES)", "OPEN", "WEP"], answer: 2, explain: "Chuẩn 802.11ac chỉ hỗ trợ WPA2-AES và OPEN (không dùng TKIP/WEP)." },
  { id: 93, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Three management protocols that provide encrypted access to wireless equipment?", options: ["SSH, HTTPS, SNMPv3", "Telnet, HTTP, SNMPv2c", "SSH, HTTP, SNMPv1", "HTTPS, Telnet, SNMPv3"], answer: 0, explain: "3 giao thức quản trị có mã hóa: SSH, HTTPS và SNMPv3." },
  { id: 94, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Two authentication methods for wireless single sign-on (SSO)?", options: ["LDAP & RADIUS", "Local auth & PSK", "WEP & PSK", "Local auth & LDAP"], answer: 0, explain: "LDAP và RADIUS hỗ trợ xác thực tập trung / SSO cho mạng không dây." },
  { id: 95, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Guest wireless requiring users to log in via a splash page prior to accessing the network?", options: ["LDAP", "RADIUS", "local authentication", "WebAuth"], answer: 3, explain: "WebAuth (Web Authentication) hiển thị trang đăng nhập (captive portal/splash page)." },
  { id: 96, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which two security appliances will you use in a network?", options: ["ATM & IOS", "IDS & IPS", "IOX & SDM", "IOS & SDM"], answer: 1, explain: "IDS (phát hiện xâm nhập) và IPS (ngăn chặn xâm nhập)." },
  { id: 97, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which statement is true of all firewalls?", options: ["They maintain a state table.", "They hide the source of network connections.", "They operate at Layer 7 of the OSI model.", "They are multihomed devices."], answer: 3, explain: "Mọi firewall đều là thiết bị multihomed (có ít nhất 2 giao diện mạng)." },
  { id: 98, topic: "cisco", topicName: "Quản trị an ninh mạng Cisco", q: "Which statement is true regarding a stateless packet-filtering firewall?", options: ["It can operate at Layer 4 of the OSI model.", "It is more secure than a stateful firewall.", "It tracks packets as part of a stream.", "It is not susceptible to IP spoofing attacks."], answer: 0, explain: "Stateless packet-filtering firewall có thể lọc đến Layer 4 (cổng TCP/UDP)." }
];

// ==================== 20 CÂU TRẢ LỜI NGẮN ====================
const SHORT_ESSAY_DATA = [
  { id: 1, numLabel: "Câu 1", topic: "crypto", topicName: "Mật mã & Hash", question: "What is ciphertext?", hint: "Bản mã đầu ra sau khi mã hóa.", answer: "Ciphertext is the scrambled, unreadable output produced after applying an encryption algorithm and a key to plaintext." },
  { id: 2, numLabel: "Câu 2", topic: "acl", topicName: "ACL & Wildcard", question: "What is the purpose of a wildcard mask in an ACL?", hint: "Bit 0 và bit 1.", answer: "A wildcard mask tells the router which bits of an IPv4 address to check (0 = match exact bit) and which bits to ignore (1 = ignore bit) when filtering packets." },
  { id: 3, numLabel: "Câu 3", topic: "acl", topicName: "ACL & Wildcard", question: "What wildcard mask would match the subnet range 172.30.16.0 to 172.30.31.255?", hint: "31 - 16 = 15 ở octet thứ 3.", answer: "0.0.15.255 (16 contiguous /24 blocks: 31 − 16 = 15 in the third octet)." },
  { id: 4, numLabel: "Câu 4", topic: "crypto", topicName: "Mật mã & Hash", question: "What is plaintext?", hint: "Dữ liệu gốc đọc được.", answer: "Plaintext is the original, readable message or unencrypted data fed into an encryption algorithm as input." },
  { id: 5, numLabel: "Câu 5", topic: "key", topicName: "Key & Chữ ký số", question: "What does \"public key\" mean in asymmetric cryptography?", hint: "Khóa chia sẻ công khai.", answer: "The public key is the openly shared key in an asymmetric key pair used by anyone to encrypt messages for the key owner or to verify the owner's digital signatures." },
  { id: 6, numLabel: "Câu 6", topic: "crypto", topicName: "Mật mã & Hash", question: "Name one symmetric encryption algorithm.", hint: "AES, DES, 3DES, RC4...", answer: "AES (Advanced Encryption Standard) — other valid examples: DES, 3DES, RC4." },
  { id: 7, numLabel: "Câu 7", topic: "crypto", topicName: "Mật mã & Hash", question: "Which type of cryptography uses the same key for encryption and decryption?", hint: "Đối xứng.", answer: "Symmetric cryptography (also known as private-key or conventional cryptography)." },
  { id: 8, numLabel: "Câu 8", topic: "crypto", topicName: "Mật mã & Hash", question: "Name one asymmetric encryption algorithm.", hint: "RSA, ECC, DH...", answer: "RSA — other valid examples: ECC, Diffie-Hellman, ElGamal." },
  { id: 9, numLabel: "Câu 9", topic: "crypto", topicName: "Mật mã & Hash", question: "What is a hash function?", hint: "Hàm một chiều độ dài cố định.", answer: "A cryptographic hash function is a one-way mathematical algorithm that maps an arbitrary-length input message into a fixed-length output string (hash value or message digest) used to verify data integrity." },
  { id: 10, numLabel: "Câu 10", topic: "acl", topicName: "ACL & Wildcard", question: "Write the wildcard mask for a /24 network.", hint: "255.255.255.255 - 255.255.255.0", answer: "0.0.0.255" },
  { id: 11, numLabel: "Câu 11", topic: "crypto", topicName: "Mật mã & Hash", question: "What is the main purpose of cryptography?", hint: "4 tính chất bảo mật.", answer: "The main purpose of cryptography is to secure information and communications by ensuring confidentiality, integrity, authentication, and non-repudiation against unauthorized parties." },
  { id: 12, numLabel: "Câu 12", topic: "acl", topicName: "ACL & Wildcard", question: "In a wildcard mask, what does the bit \"0\" mean?", hint: "Match hay ignore?", answer: "A binary bit 0 means the corresponding bit in the IP address must match (must be checked)." },
  { id: 13, numLabel: "Câu 13", topic: "crypto", topicName: "Mật mã & Hash", question: "An attacker captures an encrypted message but cannot decrypt it because they do not have the key. Which cryptographic property is being upheld?", hint: "C trong CIA.", answer: "Confidentiality." },
  { id: 14, numLabel: "Câu 14", topic: "key", topicName: "Key & Chữ ký số", question: "What does \"private key\" mean in asymmetric cryptography?", hint: "Khóa bí mật của chủ sở hữu.", answer: "The private key is the secret key kept exclusively by its owner, used to decrypt messages encrypted with the corresponding public key or to generate digital signatures." },
  { id: 15, numLabel: "Câu 15", topic: "crypto", topicName: "Mật mã & Hash", question: "What is a \"Brute-force attack\"?", hint: "Thử vét cạn mọi khóa.", answer: "A brute-force attack is an exhaustive key-search attack in which the attacker systematically tries every possible key until an intelligible plaintext translation is found." },
  { id: 16, numLabel: "Câu 16", topic: "acl", topicName: "ACL & Wildcard", question: "What keyword can replace the wildcard mask 0.0.0.0 in ACLs?", hint: "Đứng trước IP cụ thể.", answer: "host (placed before the specific IP address, e.g., host 192.168.1.10)." },
  { id: 17, numLabel: "Câu 17", topic: "crypto", topicName: "Mật mã & Hash", question: "A database stores user passwords by hashing them. An attacker steals the hash values. Why can't the attacker easily recover the original passwords?", hint: "Pre-image resistance / một chiều.", answer: "Because cryptographic hash functions possess pre-image resistance (one-way property), making it computationally infeasible to reverse a hash output back into its original input." },
  { id: 18, numLabel: "Câu 18", topic: "key", topicName: "Key & Chữ ký số", question: "Which protocol is commonly used for secure key exchange?", hint: "DH hoặc IKE.", answer: "Diffie-Hellman (DH) key exchange protocol (or IKE in IPsec)." },
  { id: 19, numLabel: "Câu 19", topic: "crypto", topicName: "Mật mã & Hash", question: "We have the following hash string: 4c99fa5ad51c114e27677072e219727c. Can you identify the hashing algorithm used here?", hint: "32 ký tự hex = 128 bit.", answer: "MD5 (The string contains 32 hexadecimal characters = 128 bits, which is the fixed output length of MD5)." },
  { id: 20, numLabel: "Câu 20", topic: "key", topicName: "Key & Chữ ký số", question: "Scenario: A user receives a software update file digitally signed by the vendor. What does the digital signature guarantee?", hint: "3 tính chất.", answer: "It guarantees Authenticity (genuinely from the vendor), Integrity (not altered in transit), and Non-repudiation (vendor cannot deny signing the file)." }
];

// ==================== 4 DẠNG TỰ LUẬN + NOTE + BÀI GIẢI VÍ DỤ ====================
const ESSAY_GUIDES_DATA = [
  {
    id: "rsa",
    num: "DẠNG 1",
    shortTitle: "1. RSA Encryption",
    title: "RSA Public-Key Encryption (Sinh khóa, Mã hóa & Giải mã)",
    formulas: ["n = p × q", "φ(n) = (p−1)(q−1)", "d × e ≡ 1 (mod φ(n))", "C = M^e mod n", "M = C^d mod n"],
    diagramKey: "rsa",
    diagramCaption: "Minh họa luồng mã hóa và giải mã RSA với M = 14, p = 3, q = 17.",
    steps: [
      "Chọn 2 số nguyên tố lớn p, q khác nhau. Tính n = p×q và hàm Euler φ(n) = (p−1)(q−1).",
      "Chọn e thỏa 1 < e < φ(n) và gcd(e, φ(n)) = 1. Tìm nghịch đảo modular d sao cho d×e ≡ 1 (mod φ(n)). Xuất PU={e,n}, PR={d,n}.",
      "Mã hóa C = M^e mod n; Giải mã M = C^d mod n (dùng lũy thừa theo bình phương liên tiếp khi số mũ lớn)."
    ],
    tip: "Độ an toàn của RSA dựa trên bài toán không khả thi về mặt tính toán: phân tích số nguyên lớn n = p×q thành thừa số nguyên tố và suy ra khóa riêng d từ khóa công khai (e, n).",
    practice: {
      prompt: "Bài giải ví dụ gốc: Mã hóa plaintext M = 14, sau đó giải mã ciphertext với p = 3 và q = 17.",
      answer: "PU = {3, 51}, PR = {11, 51} • Ciphertext C = 41 • Plaintext khôi phục M = 14.",
      steps: [
        "n = 3 × 17 = 51; φ(n) = (3−1)(17−1) = 32.",
        "Chọn e = 3 vì gcd(3, 32) = 1. Tìm d: 3 × 11 = 33 ≡ 1 (mod 32) ⇒ d = 11.",
        "Mã hóa: C = 14³ mod 51. Ta có 14² = 196 ≡ 43 (mod 51) ⇒ 43 × 14 = 602 ≡ 41 (mod 51).",
        "Giải mã: M = 41¹¹ mod 51 (lưu ý 41 ≡ −10). 41² ≡ 100 ≡ −2; 41⁴ ≡ 4; 41⁸ ≡ 16. Suy ra 41¹¹ ≡ 16×(−2)×(−10) = 320 ≡ 14 (mod 51)."
      ]
    }
  },
  {
    id: "playfair",
    num: "DẠNG 2",
    shortTitle: "2. Playfair Cipher",
    title: "Playfair Cipher (Ma trận 5×5 & Mã hóa cặp ký tự)",
    formulas: ["Ma trận 5×5 (gộp I/J)", "Tách cặp digram", "Chèn X nếu trùng cặp/lẻ"],
    diagramKey: "playfair",
    diagramCaption: "Ma trận Playfair 5×5 với từ khóa DUYTAN và 3 quy tắc dịch chuyển.",
    steps: [
      "Điền các ký tự không trùng của khóa vào ma trận 5×5 trước (gộp I/J vào 1 ô), sau đó điền các chữ cái còn lại theo thứ tự bảng chữ cái.",
      "Tách bản rõ thành từng cặp 2 ký tự (digram). Nếu 2 chữ trong cùng cặp trùng nhau hoặc lẻ cuối thì chèn chữ đệm (thường là X).",
      "Áp dụng 3 quy tắc: Cùng hàng (dịch phải 1 ô, vòng lại) • Cùng cột (dịch xuống 1 ô, vòng lại) • Khác hàng & cột (hình chữ nhật: đổi góc trên cùng hàng)."
    ],
    tip: "Kiểm tra kỹ tọa độ (row, col) của từng chữ cái trước khi suy ra chữ mã hóa.",
    practice: {
      prompt: "Bài giải ví dụ gốc: Với khóa DUYTAN, mã hóa bản rõ \"DUYTANUNIVERSITY\" bằng mật mã Playfair.",
      answer: "UYTADFDBHWFQWGAT",
      steps: [
        "Tách cặp (16 chữ, không có cặp trùng): DU | YT | AN | UN | IV | ER | SI | TY.",
        "DU (cùng hàng 0) → UY | YT (cùng hàng 0) → TA | AN (chữ nhật) → DF | UN (chữ nhật) → DB.",
        "IV (chữ nhật) → HW | ER (chữ nhật) → FQ | SI (chữ nhật) → WG | TY (cùng hàng 0) → AT.",
        "Ghép lại ta được: UYTADFDBHWFQWGAT."
      ]
    }
  },
  {
    id: "caesar",
    num: "DẠNG 3",
    shortTitle: "3. Caesar Cipher",
    title: "Caesar Cipher (Mã dịch chuyển đơn bảng chữ cái)",
    formulas: ["A=0, B=1, ..., Z=25", "C = (p + k) mod 26", "p = (C − k) mod 26"],
    diagramKey: "caesar",
    diagramCaption: "Minh họa dịch chuyển Caesar với khóa k = 7 (D → K, vòng Z → A).",
    steps: [
      "Ánh xạ từng chữ cái tiếng Anh sang số từ 0 đến 25 (A=0, B=1, ..., Z=25).",
      "Cộng khóa dịch chuyển k vào giá trị số p; nếu tổng ≥ 26 thì lấy phần dư mod 26 (vòng lại A).",
      "Ánh xạ ngược giá trị số C về chữ cái để thu được bản mã."
    ],
    tip: "Với giải mã (C − k) < 0, cộng thêm 26 trước khi đổi về chữ cái.",
    practice: {
      prompt: "Bài giải ví dụ gốc: Sử dụng Caesar Cipher để mã hóa \"DUYTANUNIVERSITY\" với khóa k = 7.",
      answer: "KBFAHUBUPCLYZPAF",
      steps: [
        "D(3)→K(10), U(20)→B(1), Y(24)→F(5), T(19)→A(0), A(0)→H(7), N(13)→U(20).",
        "U(20)→B(1), N(13)→U(20), I(8)→P(15), V(21)→C(2), E(4)→L(11).",
        "R(17)→Y(24), S(18)→Z(25), I(8)→P(15), T(19)→A(0), Y(24)→F(5)."
      ]
    }
  },
  {
    id: "model",
    num: "DẠNG 4",
    shortTitle: "4. Hệ mật (P,C,K,E,D)",
    title: "Mô hình Hệ mật 5 thành phần (P, C, K, E, D)",
    formulas: ["Ek : P → C", "Dk' : C → P", "Dk'(Ek(x)) = x"],
    diagramKey: "model",
    diagramCaption: "Mô hình hệ mật đối xứng (Conventional Cryptographic System) với kênh an toàn truyền khóa.",
    steps: [
      "P (Plaintext Space): tập hữu hạn các thông điệp bản rõ có thể làm đầu vào.",
      "C (Ciphertext Space): tập hữu hạn các bản mã đầu ra sau khi mã hóa. K (Key Space): tập hữu hạn các khóa điều khiển.",
      "E (Encryption Family): họ hàm mã hóa Ek: P → C. D (Decryption Family): họ hàm giải mã Dk': C → P khôi phục bản rõ (k'=k với đối xứng, k'≠k với bất đối xứng)."
    ],
    tip: "Khi vẽ sơ đồ hệ mật đối xứng, nhớ ghi đủ 2 kênh: Kênh không an toàn (Insecure Channel) truyền Ciphertext C và Kênh an toàn (Secure Channel) truyền khóa k từ Key Source.",
    practice: {
      prompt: "Trình bày lại ý nghĩa 5 thành phần (P, C, K, E, D) và vẽ sơ đồ mô hình hệ mật đối xứng.",
      answer: "P, C, K là 3 không gian hữu hạn; E, D là 2 họ hàm mã hóa/giải mã; sơ đồ gồm Sender → E → C → D → Recipient + Key Source.",
      steps: [
        "Ghi đúng ký hiệu ánh xạ Ek: P → C và Dk': C → P với tính chất Dk'(Ek(x)) = x.",
        "Phân biệt rõ hệ đối xứng (k' = k) và bất đối xứng (k' ≠ k).",
        "Vẽ đủ mũi tên kênh không an toàn (C) và đối thủ (Opponent/Cryptanalyst) nghe lén."
      ]
    }
  }
];

const ALL_ESSAY_SOLUTIONS = [
  { id: 1, title: "Câu 1 – RSA (M=14, p=3, q=17)", result: "n=51, φ(n)=32, e=3, d=11 • C = 41 • Giải mã lại M = 14" },
  { id: 2, title: "Câu 2 – Playfair (Key: DUYTAN)", result: "Plaintext: DUYTANUNIVERSITY → Ciphertext: UYTADFDBHWFQWGAT" },
  { id: 3, title: "Câu 3 – Caesar (k = 7)", result: "Plaintext: DUYTANUNIVERSITY → Ciphertext: KBFAHUBUPCLYZPAF" },
  { id: 4, title: "Câu 4 – Hệ mật (P, C, K, E, D)", result: "Ek: P→C, Dk': C→P, Dk'(Ek(x))=x • Vẽ sơ đồ 2 kênh (an toàn / không an toàn)" }
];
