"""Build the fixed drill bank. Requires chess 2.0.0."""
import chess as c,random as r,json
r.seed(1500)
bank=[]
def put(t,b,moves):
 if len(bank)%2:b=b.mirror(); moves=[c.Move(c.square_mirror(m.from_square),c.square_mirror(m.to_square),m.promotion) for m in moves]
 san=[]
 fen=b.fen()
 for m in moves:
  assert m in b.legal_moves
  san.append(b.san(m));b.push(m)
 bank.append([t,fen,' '.join(san)])
def board(p):
 b=c.Board(None)
 for pc in p:
  a=r.choice([x for x in range(8,56) if not b.piece_at(x)] if pc.lower()=='p' else [x for x in range(64) if not b.piece_at(x)])
  b.set_piece_at(a,c.Piece.from_symbol(pc))
 return b
def takes(b,s):return [m for m in b.legal_moves if m.to_square==s]
for t in range(6):
 target=len(bank)+100
 while len(bank)<target:
  n=(len(bank)%100)//20
  noise='PpBNbrpP'[:n]
  b=board(['KkqBRnp','KkNq','KkQ','KkRp','KkQq','KkRrB'][t]+noise)
  if not b.is_valid() or (b.is_check() and t!=4): continue
  moves=[]
  if t==0:
   q=next(iter(b.pieces(c.QUEEN,False)))
   for m in takes(b,q):
    b.push(m)
    if not takes(b,q) and not b.is_stalemate(): moves.append([m])
    b.pop()
  if t==1:
   q=next(iter(b.pieces(c.QUEEN,False)))
   if takes(b,q):continue
   for m in b.generate_legal_moves(from_mask=b.knights):
    if not b.gives_check(m) or not c.BB_KNIGHT_ATTACKS[m.to_square] & (1<<q): continue
    b.push(m); answers=list(b.legal_moves)
    if answers and all(b.piece_type_at(a.from_square)==c.KING and a.to_square!=m.to_square for a in answers):
     follow=c.Move(m.to_square,q)
     a=r.choice(answers);b.push(a)
     if follow in b.legal_moves:moves.append([m,a,follow])
     b.pop()
    b.pop()
  if t in (2,3):
   if c.square_rank(b.king(False)) not in [0,7] and c.square_file(b.king(False)) not in [0,7]:continue
   for m in b.legal_moves:
    if not b.gives_check(m):continue
    b.push(m)
    if b.is_checkmate():moves.append([m])
    b.pop()
  if t==4:
   if not b.is_check():continue
   l=list(b.legal_moves)
   if len(l)==1:moves.append(l)
  if t==5:
   rook=next(iter(b.pieces(c.ROOK,False)))
   if not b.is_attacked_by(False,rook): continue
   for m in takes(b,rook):
    if b.piece_type_at(m.from_square)!=c.BISHOP:continue
    b.push(m)
    if not takes(b,rook):moves.append([m])
    b.pop()
  if len(moves)==1:put(t,b,moves[0])
 print(t,len(bank),flush=True)
json.dump(bank,open('src/bank.json','w'))
