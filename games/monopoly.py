"""A shared property-trading board game with a 40-space board."""
import time
from .base import Game, GameError

# name, price, colour group, base rent, house cost
DATA = {
 1:('Mediterranean Avenue',60,'brown',2,50),3:('Baltic Avenue',60,'brown',4,50),
 6:('Oriental Avenue',100,'lightblue',6,50),8:('Vermont Avenue',100,'lightblue',6,50),9:('Connecticut Avenue',120,'lightblue',8,50),
 11:('St. Charles Place',140,'pink',10,100),13:('States Avenue',140,'pink',10,100),14:('Virginia Avenue',160,'pink',12,100),
 16:('St. James Place',180,'orange',14,100),18:('Tennessee Avenue',180,'orange',14,100),19:('New York Avenue',200,'orange',16,100),
 21:('Kentucky Avenue',220,'red',18,150),23:('Indiana Avenue',220,'red',18,150),24:('Illinois Avenue',240,'red',20,150),
 26:('Atlantic Avenue',260,'yellow',22,150),27:('Ventnor Avenue',260,'yellow',22,150),29:('Marvin Gardens',280,'yellow',24,150),
 31:('Pacific Avenue',300,'green',26,200),32:('North Carolina Avenue',300,'green',26,200),34:('Pennsylvania Avenue',320,'green',28,200),
 37:('Park Place',350,'blue',35,200),39:('Boardwalk',400,'blue',50,200),
 5:('Reading Railroad',200,'rail',25,0),15:('Pennsylvania Railroad',200,'rail',25,0),25:('B. & O. Railroad',200,'rail',25,0),35:('Short Line',200,'rail',25,0),
 12:('Electric Company',150,'utility',0,0),28:('Water Works',150,'utility',0,0)}
SPECIAL = {0:'GO',2:'Community Chest',4:'Income Tax',7:'Chance',10:'Jail / Just Visiting',17:'Community Chest',20:'Free Parking',22:'Chance',30:'Go to Jail',33:'Community Chest',36:'Chance',38:'Luxury Tax'}
# Official rent schedule, indexed by number of houses (5 = hotel).
RENTS = {1:[2,10,30,90,160,250],3:[4,20,60,180,320,450],6:[6,30,90,270,400,550],8:[6,30,90,270,400,550],9:[8,40,100,300,450,600],11:[10,50,150,450,625,750],13:[10,50,150,450,625,750],14:[12,60,180,500,700,900],16:[14,70,200,550,750,950],18:[14,70,200,550,750,950],19:[16,80,220,600,800,1000],21:[18,90,250,700,875,1050],23:[18,90,250,700,875,1050],24:[20,100,300,750,925,1100],26:[22,110,330,800,975,1150],27:[22,110,330,800,975,1150],29:[24,120,360,850,1025,1200],31:[26,130,390,900,1100,1275],32:[26,130,390,900,1100,1275],34:[28,150,450,1000,1200,1400],37:[35,175,500,1100,1300,1500],39:[50,200,600,1400,1700,2000]}


# Card IDs stay in a shuffled queue; a jail card remains out until it is used.
CHANCE = [
 ('Advance to GO.', 'move', 0), ('Advance to Illinois Avenue.', 'move', 24),
 ('Advance to St. Charles Place.', 'move', 11), ('Advance to the nearest railroad; pay double rent.', 'rail', None),
 ('Advance to the nearest railroad; pay double rent.', 'rail', None), ('Advance to the nearest utility; pay ten times the dice.', 'utility', None),
 ('The bank pays you a $50 dividend.', 'credit', 50), ('Keep this card to leave jail.', 'jail_card', None),
 ('Go back three spaces.', 'back', 3), ('Go directly to jail.', 'jail', None),
 ('Make repairs: $25 per house and $100 per hotel.', 'repairs', (25,100)), ('Pay a $15 fine.', 'debit', 15),
 ('Take a trip to Reading Railroad.', 'move', 5), ('Advance to Boardwalk.', 'move', 39),
 ('Pay each other player $50.', 'pay_players', 50), ('Your investment matures: collect $150.', 'credit', 150),
]
CHEST = [
 ('Advance to GO.', 'move', 0), ('Bank error in your favor: collect $200.', 'credit', 200),
 ('Doctor’s fee: pay $50.', 'debit', 50), ('From sale of stock: collect $50.', 'credit', 50),
 ('Keep this card to leave jail.', 'jail_card', None), ('Go directly to jail.', 'jail', None),
 ('Holiday fund matures: collect $100.', 'credit', 100), ('Income tax refund: collect $20.', 'credit', 20),
 ('It is your birthday: collect $10 from each player.', 'collect_players', 10), ('Life insurance matures: collect $100.', 'credit', 100),
 ('Pay hospital fees of $100.', 'debit', 100), ('Pay school fees of $50.', 'debit', 50),
 ('Collect $25 consultancy fee.', 'credit', 25), ('Street repairs: $40 per house and $115 per hotel.', 'repairs', (40,115)),
 ('You won second prize in a beauty contest: collect $10.', 'credit', 10), ('You inherit $100.', 'credit', 100),
]

class Monopoly(Game):
    id='monopoly'; name='Monopoly'; icon='🎩'; category='classic'; min_players=2; max_players=6
    blurb='Buy streets, collect rent and build a skyline on a 3D board.'
    badges = {
        **Game.badges,
        'monopolist': ('🏘️', 'Monopolist', 'Complete a full colour group'),
        'hotelier': ('🏨', 'Hotelier', 'Build a hotel on a property'),
        'rail_baron': ('🚂', 'Rail baron', 'Own all four railroads at once'),
        'landlord': ('💰', 'Big rent', 'Collect $500 or more in a single rent payment'),
        'auction_shark': ('🔨', 'Bargain hunter', 'Win a property at auction below list price'),
        'tycoon': ('🎩', 'Real estate tycoon', 'Win a game with $3,000 or more net worth'),
        'jailbird': ('🎲', 'Lucky break', 'Roll doubles to escape from jail'),
        'utilities': ('💡', 'Power couple', 'Own both utilities at once'),
        'first_build': ('🏠', 'First foundation', 'Build your first house on a monopoly'),
        'skyline': ('🏙️', 'Skyline builder', 'Own 10 or more buildings at once'),
    }
    settings_schema={'turn_limit': ('Game length', [(400, '400 turns, then largest estate'), (150, '150 turns (quick game)'), (0, 'Until one player remains')], 400),
                     'houses': ('Houses', [('set', 'Need the full colour set (classic)'), ('any', 'Build on any street you own')], 'set'),
                     'starting_cash': ('Starting cash', [(1500, '$1,500 (classic)'), (2000, '$2,000 (fast start)'), (1000, '$1,000 (tight budget)')], 1500),
                     'free_parking': ('Free Parking', [('classic', 'No effect (classic)'), ('jackpot', 'Collect taxes & fines')], 'classic'),
                     'double_go': ('Landing on GO', [('classic', 'Collect $200 (classic)'), ('double', 'Collect $400 on exact landing')], 'classic'),
                     'auctions': ('Declined properties', [('on', 'Auction to highest bidder (classic)'), ('off', 'Return to bank')], 'on')}
    howto=['Roll and travel around the board. Passing GO pays $200.', 'Buy unowned properties; pay rent when you land on another player’s property.', 'Own every street in a colour group to build evenly: four houses become a hotel.', 'Use Sell building or Mortgage to raise cash. Last player solvent wins.', 'Declined properties go to auction. Trade properties and cash with other players.', 'Use a jail card, pay $50, or try doubles to leave jail. Debts trigger automatic liquidation. With the 400-turn limit, the largest estate wins; the host can instead play until one remains.']
    def start(self, seated, rng):
        self.rng=rng; self.seats=[p.id for p in seated]; self.owners={}; self.buildings={}; self.mortgaged=[]
        self.dice=[1,1]; self.roll_id=0; self.move=None; self.last_card=None; self.stage='roll'; self.doubles=0; self.turn_count=0; self.message='Roll to begin.'; self.auction=None; self.trade=None; self.debt=None; self.pot=0; self.bot_trade_attempts=[]
        self.decks={'chance':list(range(len(CHANCE))), 'chest':list(range(len(CHEST)))}
        for deck in self.decks.values(): rng.shuffle(deck)
        start_cash=self.s.get('starting_cash', 1500)
        for p in seated: p.g.money=start_cash; p.g.position=0; p.g.jail=0; p.g.jail_cards=[]
        self.room.begin_turn(seated[0].id)
        self.history=[]; self.record_history('Game started')
    def bank_supply(self):
        used_houses=sum(b for b in self.buildings.values() if 0 < b < 5)
        used_hotels=sum(1 for b in self.buildings.values() if b == 5)
        return max(0, 32 - used_houses), max(0, 12 - used_hotels)
    def group(self, i): return [n for n,d in DATA.items() if d[2]==DATA[i][2]]
    def owns_group(self,p,i): return all(self.owners.get(n)==p.id for n in self.group(i))
    def any_houses(self): return self.s.get('houses','set')=='any'
    def bgroup(self,i):
        # Streets that build evenly together: the whole colour group, or (house rule) only the owner's streets in it (#2202).
        g=self.group(i)
        return [n for n in g if self.owners.get(n)==self.owners.get(i)] if self.any_houses() else g
    def can_build(self,p,i): return bool(DATA[i][4]) and (self.owns_group(p,i) or (self.any_houses() and self.owners.get(i)==p.id))
    def check_set_awards(self, p, i):
        if i not in DATA or not self.owns_group(p, i): return
        if DATA[i][4]: self.award(p, 'monopolist')
        elif DATA[i][2] == 'rail': self.award(p, 'rail_baron')
        elif DATA[i][2] == 'utility': self.award(p, 'utilities')
    def rent(self,i,roll):
        d=DATA[i]; owner=self.room.players[self.owners[i]]
        if i in self.mortgaged: return 0
        if d[2]=='rail': return 25*2**(sum(self.owners.get(n)==owner.id for n in self.group(i))-1)
        if d[2]=='utility': return roll*(10 if all(self.owners.get(n)==owner.id for n in self.group(i)) else 4)
        b=self.buildings.get(i,0)
        return RENTS[i][b] * (2 if not b and self.owns_group(owner,i) and not any(n in self.mortgaged for n in self.group(i)) else 1)
    def _has_liquid_assets(self, p):
        return any(self.owners.get(i) == p.id and (self.buildings.get(i, 0) > 0 or i not in self.mortgaged) for i in self.owners)
    def _bankrupt(self, p, creditor=None):
        if creditor and p.g.money < 0:
            creditor.g.money += p.g.money  # only the available assets can be paid
        p.g.money=0
        p.eliminated=True
        if creditor: creditor.g.jail_cards.extend(p.g.jail_cards)
        else:
            for deck,card in p.g.jail_cards: self.decks[deck].append(card)
        p.g.jail_cards=[]
        for i in list(self.owners):
            if self.owners[i]==p.id:
                if creditor: self.owners[i]=creditor.id
                else:
                    del self.owners[i]; self.buildings.pop(i,None)
                    if i in self.mortgaged: self.mortgaged.remove(i)
        self.room.add_log(f'{p.name} is bankrupt!', 'big')
        alive=[self.room.players[x] for x in self.seats if x in self.room.players and not self.room.players[x].eliminated]
        if len(alive)==1:
            if self.net_worth(alive[0])>=3000: self.award(alive[0], 'tycoon')
            self.room.finish(alive[0],f'🏆 {alive[0].name} wins Monopoly!')
    def _auto_liquidate(self, p, creditor=None):
        # Sell the minimum needed, keeping buildings even within each colour group.
        while p.g.money<0:
            developed=[i for i in self.owners if self.owners[i]==p.id and self.buildings.get(i,0)>0
                       and self.buildings[i]==max(self.buildings.get(n,0) for n in self.bgroup(i))]
            if not developed: break
            i=max(developed,key=lambda n: DATA[n][4]); self.buildings[i]-=1; p.g.money+=DATA[i][4]//2
            self.room.add_log(f'{p.name} automatically sold a building on {DATA[i][0]} for ${DATA[i][4]//2:,}.')
        for i in list(self.owners):
            if p.g.money>=0: break
            if self.owners[i]==p.id and i not in self.mortgaged and not any(self.buildings.get(n,0) for n in self.bgroup(i)):
                p.g.money+=DATA[i][1]//2; self.mortgaged.append(i)
                self.room.add_log(f'{p.name} automatically mortgaged {DATA[i][0]} for ${DATA[i][1]//2:,}.')
        if p.g.money<0:
            self._bankrupt(p, creditor)
    def pay(self,p,amount,creditor=None,interactive=False,to_pot=False):
        p.g.money-=amount
        if creditor: creditor.g.money+=amount
        elif to_pot and self.s.get('free_parking','classic')=='jackpot':
            self.pot=getattr(self,'pot',0)+amount
        if p.g.money<0:
            if interactive and not getattr(p,'bot',None) and p.id==self.room.turn and self._has_liquid_assets(p):
                self.debt={'player':p.id,'creditor':creditor.id if creditor else None,'resume_stage':self.stage}
                self.stage='debt'
                return
            self._auto_liquidate(p,creditor)
    def move_to(self,p,pos,collect=True, jump=False):
        old=p.g.position
        if collect and pos<old:
            bonus=400 if (pos==0 and self.s.get('double_go','classic')=='double') else 200
            p.g.money+=bonus
            if bonus==400: self.room.add_log(f'{p.name} landed on GO and collected $400!')
        segment={'from':old,'to':pos,'jump':jump}
        path=(self.move['path'] if self.move and self.move['id']==self.roll_id and self.move['player']==p.id else [])
        p.g.position=pos; self.move={'player':p.id,'from':path[0]['from'] if path else old,'to':pos,'id':self.roll_id,'path':[*path,segment]}
    def land(self,p, rent_mode=None, interactive=False):
        i=p.g.position
        if i in DATA:
            if i not in self.owners: self.stage='buy'; self.message=f'{DATA[i][0]} is available for ${DATA[i][1]:,}.'
            elif self.owners[i]!=p.id:
                owner=self.room.players[self.owners[i]]
                if rent_mode=='utility' and i not in self.mortgaged:
                    self.dice=[self.rng.randint(1,6),self.rng.randint(1,6)]
                    rent=sum(self.dice)*10
                    self.pay(p,rent,owner,interactive=interactive)
                    self.message=f'{p.name} rolled {self.dice[0]}+{self.dice[1]} and pays {owner.name} ${rent:,} (10× dice).'
                else:
                    rent=self.rent(i,sum(self.dice))
                    if rent_mode=='rail': rent*=2
                    self.pay(p,rent,owner,interactive=interactive); self.message=f'{p.name} pays {owner.name} ${rent:,} rent.'
                if rent>=500: self.award(owner, 'landlord')
            else: self.message=f'{p.name} lands on their own {DATA[i][0]}.'
        elif i in (4,38):
            amount=200 if i==4 else 100; self.pay(p,amount,interactive=interactive,to_pot=True); self.message=f'{p.name} pays ${amount:,} tax.'
        elif i==20 and self.s.get('free_parking','classic')=='jackpot' and getattr(self,'pot',0)>0:
            won=self.pot; self.pot=0; p.g.money+=won
            self.message=f'{p.name} lands on Free Parking and collects the ${won:,} jackpot!'
        elif i==30:
            self.move_to(p,10,False,jump=True); p.g.jail=1; self.doubles=0; self.message=f'{p.name} goes to jail.'
        elif i in (2,7,17,22,33,36):
            self.draw_card(p, 'chance' if i in (7,22,36) else 'chest', interactive=interactive)
        else: self.message=f'{p.name} lands on {SPECIAL[i]}.'
        self.room.add_log(self.message)
    def draw_card(self,p,deck,interactive=False):
        cards=CHANCE if deck=='chance' else CHEST
        card=self.decks[deck].pop(0); text,kind,value=cards[card]
        if kind=='jail_card': p.g.jail_cards.append((deck,card))
        else: self.decks[deck].append(card)
        self.last_card={'id':self.roll_id,'deck':deck,'text':text,'player':p.id}
        self.message=text
        if kind=='credit': p.g.money+=value
        elif kind=='debit': self.pay(p,value,interactive=interactive,to_pot=True)
        elif kind=='repairs':
            houses=sum(n if n<5 else 0 for i,n in self.buildings.items() if self.owners.get(i)==p.id)
            hotels=sum(n==5 for i,n in self.buildings.items() if self.owners.get(i)==p.id)
            self.pay(p,houses*value[0]+hotels*value[1],interactive=interactive,to_pot=True)
        elif kind=='jail':
            self.move_to(p,10,False,jump=True); p.g.jail=1; self.doubles=0
        elif kind in ('move','back','rail','utility'):
            if kind=='move': destination=value
            elif kind=='back': destination=(p.g.position-value)%40
            else:
                choices=[5,15,25,35] if kind=='rail' else [12,28]
                destination=next((i for i in choices if i>p.g.position),choices[0])
            self.move_to(p,destination,kind!='back',jump=True); self.land(p,kind,interactive=interactive)
            self.message=text+' '+self.message
        elif kind in ('pay_players','collect_players'):
            for pid in self.seats:
                if pid==p.id or pid not in self.room.players or self.room.players[pid].eliminated: continue
                other=self.room.players[pid]
                self.pay(p,value,other,interactive=interactive) if kind=='pay_players' else self.pay(other,value,p)
                if p.eliminated or self.stage=='debt' or self.room.phase!='playing': break
    def start_auction(self, roller, i):
        bidders=[pid for pid in self.seats if pid in self.room.players and not self.room.players[pid].eliminated]
        self.auction={'property':i,'roller':roller.id,'bidders':bidders,'high':None,'bid':0}
        self.stage='auction'; self.room.begin_turn(bidders[0])
        self.message=f'Auction: {DATA[i][0]}. Bid or pass.'
    def auction_next(self, current):
        a=self.auction; remaining=a['bidders']
        if len(remaining)==1 and a['high'] is not None:
            winner=self.room.players[a['high']]; winner.g.money-=a['bid']; self.owners[a['property']]=winner.id
            self.check_set_awards(winner, a['property'])
            if a['bid']<DATA[a['property']][1]: self.award(winner, 'auction_shark')
            self.message=f"{winner.name} wins {DATA[a['property']][0]} for ${a['bid']:,}."
            self.room.add_log(self.message); roller=a['roller']; self.auction=None; self.stage='end'; self.room.begin_turn(roller); return
        if not remaining:
            self.message=f"No bids for {DATA[a['property']][0]}."; roller=a['roller']; self.auction=None; self.stage='end'; self.room.begin_turn(roller); return
        order=self.seats; start=order.index(current)
        next_id=next(order[(start+k)%len(order)] for k in range(1,len(order)+1) if order[(start+k)%len(order)] in remaining and order[(start+k)%len(order)]!=a['high'])
        self.room.begin_turn(next_id)
    def record_history(self, event):
        history=getattr(self,'history',None)
        if history is None: self.history=[]; history=self.history
        history.append({'turn':self.turn_count+1, 'event':event, 'players':{i:{'cash':self.room.players[i].g.money, 'worth':self.net_worth(self.room.players[i]), 'out':self.room.players[i].eliminated} for i in self.seats if i in self.room.players}})
        if len(history)>2000: del history[:-2000]
    def act(self,p,a):
        self._act(p,a)
        kind=a.get('type','action').replace('_',' ')
        prop=a.get('property')
        detail=f' {DATA[prop][0]}' if isinstance(prop,int) and not isinstance(prop,bool) and prop in DATA else ''
        self.record_history(f'{p.name}: {kind}{detail}. {self.message}')
    def _sell_building(self, p, i):
        if isinstance(i,bool) or not isinstance(i,int) or i not in DATA or self.owners.get(i)!=p.id: raise GameError('Choose a property you own.')
        group=self.bgroup(i); d=DATA[i]; b=self.buildings.get(i,0)
        if not b or b<max(self.buildings.get(n,0) for n in group): raise GameError('Sell buildings evenly.')
        if b==5 and self.bank_supply()[0]<4: raise GameError('Need 4 houses in the bank to downgrade a hotel.')
        p.g.money+=d[4]//2; self.buildings[i]=b-1
        self.message=f'{p.name} sold a building on {d[0]} for ${d[4]//2:,}.'
    def _mortgage_deed(self, p, i):
        if isinstance(i,bool) or not isinstance(i,int) or i not in DATA or self.owners.get(i)!=p.id: raise GameError('Choose a property you own.')
        if i in self.mortgaged or any(self.buildings.get(n,0) for n in self.bgroup(i)): raise GameError('Sell buildings in this group first.')
        self.mortgaged.append(i); p.g.money+=DATA[i][1]//2
        self.message=f'{p.name} mortgaged {DATA[i][0]} for ${DATA[i][1]//2:,}.'
    def _mortgage_fee(self, ids):
        return sum((DATA[i][1]//2*10+99)//100 for i in ids if i in self.mortgaged)
    def _act(self,p,a):
        if p.id not in self.seats or p.eliminated: raise GameError('You are not playing.')
        t=a.get('type'); i=a.get('property')
        if t=='cancel_trade' and self.stage=='trade' and self.trade and self.trade['from']==p.id:
            offer=self.trade; self.trade=None; self.stage=offer['stage']
            self.room.begin_turn(offer.get('resume',p.id))
            self.message=f'{p.name} withdrew the trade offer.'
            self.room.add_log(self.message); return
        self.require_turn(p)
        if self.stage=='debt':
            debt=self.debt or {}
            creditor=self.room.players.get(debt.get('creditor')) if debt.get('creditor') else None
            if t=='sell': self._sell_building(p,i); return
            if t=='mortgage': self._mortgage_deed(p,i); return
            if t=='pay_debt':
                if p.g.money<0: raise GameError(f'Raise ${-p.g.money:,} more before continuing.')
                self.debt=None; self.stage=debt.get('resume_stage','end')
                self.message=f'{p.name} settled their debt.'
                self.room.add_log(self.message); return
            if t=='bankrupt':
                if p.g.money>=0: raise GameError('You are solvent; click Pay debt to continue.')
                self.debt=None; self._bankrupt(p, creditor)
                if self.room.phase=='playing' and p.eliminated:
                    self.stage='roll'; self.doubles=0; self.room.advance()
                self.message=f'{p.name} declared bankruptcy.'
                return
            raise GameError('Settle your debt or declare bankruptcy.')
        if self.stage=='auction':
            auction=self.auction
            if t=='sell': self._sell_building(p,i); return
            if t=='mortgage': self._mortgage_deed(p,i); return
            if t=='bid':
                amount=a.get('amount')
                if isinstance(amount,bool) or not isinstance(amount,int) or amount<=auction['bid'] or amount>p.g.money: raise GameError('Bid more than the current bid, up to your cash.')
                auction['bid']=amount; auction['high']=p.id; self.message=f'{p.name} bids ${amount:,}.'
            elif t=='pass': auction['bidders'].remove(p.id)
            else: raise GameError('Bid or pass in the auction.')
            self.auction_next(p.id); return
        if self.stage=='trade' and t!='counter_trade':
            offer=self.trade
            if t not in ('accept_trade','reject_trade'): raise GameError('Respond to the trade first.')
            proposer=self.room.players[offer['from']]; target=self.room.players[offer['to']]
            if t=='accept_trade':
                give,receive=offer['give'],offer['receive']; cash,request=offer['cash'],offer['request']
                gj,rj=offer.get('give_jail',0),offer.get('receive_jail',0)
                p_fee=self._mortgage_fee(receive); t_fee=self._mortgage_fee(give)
                if any(self.owners.get(i)!=proposer.id for i in give) or any(self.owners.get(i)!=target.id for i in receive) or len(proposer.g.jail_cards)<gj or len(target.g.jail_cards)<rj or proposer.g.money<cash+p_fee or target.g.money<request+t_fee:
                    raise GameError('The offer is no longer valid.')
                for i in give: self.owners[i]=target.id
                for i in receive: self.owners[i]=proposer.id
                for _ in range(gj): target.g.jail_cards.append(proposer.g.jail_cards.pop(0))
                for _ in range(rj): proposer.g.jail_cards.append(target.g.jail_cards.pop(0))
                for i in give: self.check_set_awards(target, i)
                for i in receive: self.check_set_awards(proposer, i)
                proposer.g.money+=request-cash-p_fee; target.g.money+=cash-request-t_fee
                if (p_fee+t_fee) and self.s.get('free_parking','classic')=='jackpot': self.pot=getattr(self,'pot',0)+p_fee+t_fee
                self.message=f'{target.name} accepted {proposer.name}’s trade.'
            else: self.message=f'{target.name} declined {proposer.name}’s trade.'
            self.room.add_log(self.message); self.stage=offer['stage']; self.trade=None; self.room.begin_turn(offer.get('resume',proposer.id)); return
        if t in ('trade','counter_trade'):
            counter=t=='counter_trade'
            if counter:
                if self.stage!='trade' or not self.trade or self.trade['to']!=p.id: raise GameError('No trade to counter.')
                original=self.trade
            elif self.stage not in ('roll','end'): raise GameError('Finish the current action first.')
            target=a.get('target'); give=a.get('give'); receive=a.get('receive'); cash=a.get('cash',0); request=a.get('request',0)
            gj=a.get('give_jail',0); rj=a.get('receive_jail',0)
            if counter and target!=original['from']: raise GameError('Counter the player who made the offer.')
            if isinstance(give,int) and not isinstance(give,bool): give=[give]
            if isinstance(receive,int) and not isinstance(receive,bool): receive=[receive]
            if not isinstance(target,str) or not isinstance(give,list) or not isinstance(receive,list) or any(isinstance(n,bool) or not isinstance(n,int) for n in give+receive): raise GameError('Choose valid properties and a player.')
            if target not in self.seats or target==p.id or target not in self.room.players or self.room.players[target].eliminated: raise GameError('Choose another active player.')
            if len(set(give))!=len(give) or len(set(receive))!=len(receive) or any(i not in DATA or self.owners.get(i)!=p.id for i in give) or any(i not in DATA or self.owners.get(i)!=target for i in receive): raise GameError('Choose properties owned by the correct players.')
            if any(self.buildings.get(n,0) for i in give+receive for n in self.bgroup(i)): raise GameError('Sell all buildings in the traded colour groups first.')
            if any(isinstance(n,bool) or not isinstance(n,int) or n<0 for n in (cash,request,gj,rj)) or gj>len(p.g.jail_cards) or rj>len(self.room.players[target].g.jail_cards): raise GameError('Check the cash and jail card amounts.')
            p_fee=self._mortgage_fee(receive); t_fee=self._mortgage_fee(give)
            if cash+p_fee>p.g.money or request+t_fee>self.room.players[target].g.money: raise GameError('Check the cash amounts (including 10% mortgage transfer fees).')
            if not (give or receive or cash or request or gj or rj): raise GameError('Add a property, jail card, or cash to the offer.')
            self.trade={'from':p.id,'to':target,'give':give,'receive':receive,'cash':cash,'request':request,'give_jail':gj,'receive_jail':rj,'stage':original['stage'] if counter else self.stage,'resume':original.get('resume',original['from']) if counter else p.id}
            self.stage='trade'; self.room.begin_turn(target)
            self.message=f'{p.name} countered {self.room.players[target].name}’s trade offer.' if counter else f'{p.name} made {self.room.players[target].name} a trade offer.'
            return
        if t in ('pay_jail','use_jail_card'):
            if self.stage!='roll' or not p.g.jail: raise GameError('You are not waiting in jail.')
            if t=='pay_jail':
                if p.g.money<50: raise GameError('You need $50 to pay the jail fee.')
                p.g.money-=50
                if self.s.get('free_parking','classic')=='jackpot': self.pot=getattr(self,'pot',0)+50
            else:
                if not p.g.jail_cards: raise GameError('You do not have a jail card.')
                deck,card=p.g.jail_cards.pop(0); self.decks[deck].append(card)
            p.g.jail=0; self.message=f'{p.name} leaves jail. Roll to move.'; return
        if t=='roll':
            if self.stage!='roll': raise GameError('Finish this turn first.')
            self.dice=[self.rng.randint(1,6),self.rng.randint(1,6)]; self.roll_id+=1
            double=self.dice[0]==self.dice[1]
            if p.g.jail:
                if double: p.g.jail=0; self.doubles=0; self.award(p, 'jailbird')
                elif p.g.jail<3: p.g.jail+=1; self.stage='end'; self.message=f'{p.name} stays in jail.'; return
                else:
                    p.g.jail=0; self.pay(p,50,interactive=True,to_pot=True)
                    if p.eliminated:
                        if self.room.phase=='playing': self.stage='roll'; self.doubles=0; self.room.advance()
                        return
                    if self.stage=='debt': return
            else: self.doubles=self.doubles+1 if double else 0
            if self.doubles>=3:
                self.move_to(p,10,False,jump=True); p.g.jail=1; self.doubles=0; self.stage='end'; self.message='Three doubles: go to jail.'; return
            self.stage='end'; self.move_to(p,(p.g.position+sum(self.dice))%40); self.land(p,interactive=True)
            if p.eliminated and self.room.phase=='playing': self.stage='roll'; self.doubles=0; self.room.advance()
        elif t in ('buy','decline'):
            if self.stage!='buy': raise GameError('No property is being offered.')
            i=p.g.position
            if t=='buy':
                if p.g.money<DATA[i][1]: raise GameError('Not enough cash.')
                p.g.money-=DATA[i][1]; self.owners[i]=p.id; self.check_set_awards(p, i); self.message=f'{p.name} bought {DATA[i][0]}.'; self.room.add_log(self.message)
                self.stage='end'
            elif self.s.get('auctions','on')=='off':
                self.stage='end'; self.message=f'{p.name} passed on {DATA[i][0]}.'; self.room.add_log(self.message)
            else:
                self.start_auction(p,i)
        elif t in ('build','sell','mortgage','unmortgage'):
            if isinstance(i,bool) or not isinstance(i,int) or i not in DATA or self.owners.get(i)!=p.id: raise GameError('Choose a property you own.')
            group=self.bgroup(i); d=DATA[i]; b=self.buildings.get(i,0)
            if t=='build':
                if not self.can_build(p,i) or any(n in self.mortgaged for n in group) or b>=5 or b>min(self.buildings.get(n,0) for n in group): raise GameError('Build evenly on an unmortgaged complete colour group.')
                h_left,ho_left=self.bank_supply()
                if b==4 and ho_left<1: raise GameError('No hotels left in the bank.')
                if b<4 and h_left<1: raise GameError('No houses left in the bank.')
                if p.g.money<d[4]: raise GameError('Not enough cash.')
                p.g.money-=d[4]; self.buildings[i]=b+1
                self.award(p, 'first_build')
                if self.buildings[i]==5: self.award(p, 'hotelier')
                if sum(n for idx, n in self.buildings.items() if self.owners.get(idx) == p.id) >= 10: self.award(p, 'skyline')
            elif t=='sell': self._sell_building(p,i)
            elif t=='mortgage': self._mortgage_deed(p,i)
            else:
                cost=(d[1]//2*110+99)//100
                if i not in self.mortgaged or p.g.money<cost: raise GameError('Cannot lift this mortgage.')
                p.g.money-=cost; self.mortgaged.remove(i)
        elif t=='end':
            if self.stage!='end': raise GameError('Roll or resolve the property first.')
            if self.doubles and not p.g.jail: self.stage='roll'; self.message='Doubles! Roll again.'
            else:
                self.doubles=0; self.stage='roll'; self.turn_count+=1
                if self.s.get('turn_limit',400) and self.turn_count>=self.s.get('turn_limit',400):
                    alive=[self.room.players[x] for x in self.seats if x in self.room.players and not self.room.players[x].eliminated]
                    winner=max(alive,key=lambda q:self.net_worth(q))
                    if self.net_worth(winner)>=3000: self.award(winner, 'tycoon')
                    self.room.finish(winner,f'🏆 Time limit: {winner.name} wins with the largest estate!')
                else: self.room.advance(); self.message='Roll to begin your turn.'
        else: raise GameError('Unknown action.')
    def view(self,p):
        history=getattr(self,'history',[])
        if len(history)>90:
            older=history[:-30]; step=max(1,len(older)//60)
            history=older[::step]+history[-30:]
        h_left,ho_left=self.bank_supply()
        return {'monopoly':{'seats':self.seats,'spaces':[{'name':DATA[i][0] if i in DATA else SPECIAL[i], 'price':DATA[i][1] if i in DATA else 0,'group':DATA[i][2] if i in DATA else '', 'houseCost':DATA[i][4] if i in DATA else 0,'rents':RENTS.get(i),'owner':self.owners.get(i),'buildings':self.buildings.get(i,0),'mortgaged':i in self.mortgaged} for i in range(40)],'players':{i:{'money':self.room.players[i].g.money,'worth':self.net_worth(self.room.players[i]),'position':self.room.players[i].g.position,'jail':self.room.players[i].g.jail,'jailCards':len(self.room.players[i].g.jail_cards),'out':self.room.players[i].eliminated} for i in self.seats if i in self.room.players},'auction':self.auction,'trade':self.trade,'debt':getattr(self,'debt',None),'pot':getattr(self,'pot',0),'bankSupply':{'houses':h_left,'hotels':ho_left},'dice':self.dice,'doubles':self.doubles,'rollId':self.roll_id,'move':self.move,'lastCard':getattr(self,'last_card',None),'stage':self.stage,'message':self.message,'history':history,'houses':self.s.get('houses','set'),'settings':{'free_parking':self.s.get('free_parking','classic'),'double_go':self.s.get('double_go','classic'),'auctions':self.s.get('auctions','on'),'starting_cash':self.s.get('starting_cash',1500)}}}
    def net_worth(self,p):
        return p.g.money + sum((DATA[i][1]//2 if i in self.mortgaged else DATA[i][1]) + self.buildings.get(i,0)*DATA[i][4] for i in self.owners if self.owners[i]==p.id)
    def on_timeout(self):
        p=self.room.players[self.room.turn]
        if self.stage=='debt':
            debt=self.debt or {}
            creditor=self.room.players.get(debt.get('creditor')) if debt.get('creditor') else None
            self.debt=None
            self._auto_liquidate(p, creditor)
            if p.eliminated and self.room.phase=='playing':
                self.stage='roll'; self.doubles=0; self.room.advance()
            elif self.room.phase=='playing':
                self.stage=debt.get('resume_stage','end')
            return
        if self.stage=='auction': self.act(p,{'type':'pass'})
        elif self.stage=='trade': self.act(p,{'type':'reject_trade'})
        elif self.stage=='buy': self.act(p,{'type':'decline'})
        elif self.stage=='roll': self.act(p,{'type':'roll'})
        else: self.act(p,{'type':'end'})
        if self.room.phase=='playing' and self.room.turn==p.id:
            self.room.begin_turn(p.id)
    def on_leave(self,p):
        for deck,card in p.g.jail_cards: self.decks[deck].append(card)
        p.g.jail_cards=[]
        for i in list(self.owners):
            if self.owners[i]==p.id:
                del self.owners[i]; self.buildings.pop(i,None)
                if i in self.mortgaged: self.mortgaged.remove(i)
        p.eliminated=True
        self.record_history(f'{p.name} left the game.')
        alive=[self.room.players[x] for x in self.seats if x in self.room.players and not self.room.players[x].eliminated]
        if len(alive)<=1:
            self.room.finish(alive[0] if alive else None, f'{alive[0].name} wins!' if alive else 'Everyone left.'); return
        if self.stage=='debt' and self.debt and self.debt.get('player')==p.id:
            self.debt=None; self.stage='roll'; self.doubles=0; self.room.advance()
        elif self.trade and p.id in (self.trade['from'],self.trade['to']):
            offer=self.trade; self.trade=None; self.stage=offer['stage']
            resume=offer.get('resume',offer['from'])
            if resume!=p.id: self.room.begin_turn(resume)
            else:
                if self.room.turn!=p.id: self.room.begin_turn(p.id)
                self.room.advance(); self.stage='roll'; self.doubles=0
        elif self.auction:
            a=self.auction
            if p.id==a['roller']:
                self.auction=None; self.stage='roll'; self.doubles=0
                if self.room.turn!=p.id: self.room.begin_turn(p.id)
                self.room.advance()
            elif p.id in a['bidders']:
                a['bidders'].remove(p.id)
                was_high=a['high']==p.id
                if was_high: a['high']=None; a['bid']=0
                if was_high and len(a['bidders'])<=1:
                    self.message=f"No bids for {DATA[a['property']][0]}."
                    self.room.add_log(self.message); roller=a['roller']; self.auction=None; self.stage='end'; self.room.begin_turn(roller)
                elif self.room.turn==p.id or len(a['bidders'])<=1: self.auction_next(p.id)
        elif self.room.turn==p.id:
            self.stage='roll'; self.doubles=0; self.room.advance()
        self.room.add_log(f'{p.name} left the game.')
    def meta(self,p): return f'${p.g.money:,}' if hasattr(p.g,'money') else ''
    def final_scores(self): return {i:self.net_worth(self.room.players[i]) for i in self.seats if i in self.room.players}
    def bot_trade(self,p):
        """Offer a balanced swap completing both sides' sets, or cash for a missing deed."""
        attempts=getattr(self,'bot_trade_attempts',[])
        self.bot_trade_attempts=attempts
        for target_id in self.seats:
            if target_id==p.id or target_id not in self.room.players or self.room.players[target_id].eliminated: continue
            target=self.room.players[target_id]
            # Each side supplies all missing deeds in one street group. No developed
            # or mortgaged group is offered, and no unrelated property is bundled.
            def missing_sets(buyer, seller):
                result=[]; seen=set()
                for i,d in DATA.items():
                    if d[2] in seen: continue
                    seen.add(d[2]); group=self.group(i)
                    if any(self.buildings.get(n,0) or n in self.mortgaged for n in group): continue
                    if not any(self.owners.get(n)==buyer for n in group): continue
                    missing=tuple(n for n in group if self.owners.get(n)!=buyer)
                    if 1<=len(missing)<=2 and all(self.owners.get(n)==seller for n in missing): result.append(missing)
                return result
            for receive in missing_sets(p.id,target_id):
                for give in missing_sets(target_id,p.id):
                    if len(give)+len(receive)>3 or DATA[give[0]][2]==DATA[receive[0]][2]: continue
                    signature=(p.id,target_id,tuple(sorted(self.owners.items())))
                    if signature in attempts: continue
                    price_diff=sum(DATA[i][1] for i in receive)-sum(DATA[i][1] for i in give)
                    cash=max(0,price_diff); request=max(0,-price_diff)
                    if p.g.money<cash+100 or target.g.money<request+100: continue
                    attempts.append(signature)
                    self.act(p,{'type':'trade','target':target_id,'give':list(give),'receive':list(receive),'cash':cash,'request':request})
                    return True
        # Cash-for-deed fallback: offer 1.4x list price for the last missing street in a group when flush with cash.
        for target_id in self.seats:
            if target_id==p.id or target_id not in self.room.players or self.room.players[target_id].eliminated: continue
            seen=set()
            for i,d in DATA.items():
                if not d[4] or d[2] in seen: continue
                seen.add(d[2]); group=self.group(i)
                if any(self.buildings.get(n,0) or n in self.mortgaged for n in group): continue
                missing=[n for n in group if self.owners.get(n)!=p.id]
                if len(missing)==1 and self.owners.get(missing[0])==target_id:
                    prop=missing[0]; offer_cash=DATA[prop][1]*7//5
                    if p.g.money>=offer_cash+300:
                        signature=(p.id,target_id,tuple(sorted(self.owners.items())))
                        if signature in attempts: continue
                        attempts.append(signature)
                        self.act(p,{'type':'trade','target':target_id,'give':[],'receive':[prop],'cash':offer_cash,'request':0})
                        return True
        return False
    def _board_danger(self, p):
        return sum(self.rent(i, 7) for i, oid in self.owners.items() if oid != p.id and i not in self.mortgaged and self.buildings.get(i, 0) > 0)
    def bot_turn(self,p):
        self.room.bot_at=time.time()+1.2
        if self.stage=='debt':
            debt=self.debt or {}
            creditor=self.room.players.get(debt.get('creditor')) if debt.get('creditor') else None
            self.debt=None; self._auto_liquidate(p, creditor)
            if p.eliminated and self.room.phase=='playing': self.stage='roll'; self.doubles=0; self.room.advance()
            elif self.room.phase=='playing': self.stage=debt.get('resume_stage','end')
            return
        if self.stage=='auction':
            a=self.auction; prop=a['property']; price=DATA[prop][1]
            group=self.group(prop)
            completes=all(n==prop or self.owners.get(n)==p.id for n in group)
            blocks=any(other!=p.id and all(n==prop or self.owners.get(n)==other for n in group) for other in self.seats)
            max_bid=price*3//2 if (completes or blocks) else price
            step=20 if (max_bid - a['bid'] >= 40 and p.g.money - (a['bid'] + 20) >= 100) else 10
            amount=a['bid']+step
            if completes and amount<=max_bid and p.g.money-amount<100:
                unmortgaged=[i for i in self.owners if self.owners[i]==p.id and i not in self.mortgaged and not self.owns_group(p,i) and not any(self.buildings.get(n,0) for n in self.bgroup(i))]
                if unmortgaged:
                    self.act(p,{'type':'mortgage','property':min(unmortgaged,key=lambda n: DATA[n][1])}); return
            self.act(p,{'type':'bid','amount':amount} if amount<=max_bid and p.g.money-amount>=100 else {'type':'pass'})
        elif self.stage=='trade':
            offer=self.trade
            proposer=offer['from']
            proposer_completes=any(DATA[i][4] and all(n in offer['receive'] or (n not in offer['give'] and self.owners.get(n)==proposer) for n in self.group(i)) for i in offer['receive'])
            bot_completes=any(DATA[i][4] and all(n in offer['give'] or (n not in offer['receive'] and self.owners.get(n)==p.id) for n in self.group(i)) for i in offer['give'])
            t_fee=self._mortgage_fee(offer['give'])
            value_give=sum(DATA[i][1] for i in offer['give'])+offer['cash']+offer.get('give_jail',0)*50
            value_receive=sum(DATA[i][1] for i in offer['receive'])+offer['request']+offer.get('receive_jail',0)*50+t_fee
            accept=value_give>=value_receive and p.g.money>=offer['request']+t_fee and (not proposer_completes or bot_completes)
            self.act(p,{'type':'accept_trade' if accept else 'reject_trade'})
        elif self.stage=='roll':
            stay_safe=p.g.jail and p.g.jail<3 and self.turn_count>40 and self._board_danger(p)>=800
            if p.g.jail and not stay_safe and p.g.jail_cards:
                self.act(p,{'type':'use_jail_card'})
            elif p.g.jail and not stay_safe and p.g.money>=50:
                self.act(p,{'type':'pay_jail'})
            elif p.g.jail and not stay_safe:
                unmortgaged=[i for i in self.owners if self.owners[i]==p.id and i not in self.mortgaged and not any(self.buildings.get(n,0) for n in self.bgroup(i))]
                if unmortgaged:
                    self.act(p,{'type':'mortgage','property':min(unmortgaged,key=lambda n: DATA[n][1])}); return
                self.act(p,{'type':'roll'})
            else:
                self.act(p,{'type':'roll'})
        elif self.stage=='buy': self.act(p,{'type':'buy' if p.g.money>=DATA[p.g.position][1]+100 else 'decline'})
        else:
            # Recover income-producing deeds while keeping a cash buffer.
            mortgaged=[i for i in self.mortgaged if self.owners.get(i)==p.id]
            for i in sorted(mortgaged, key=lambda n: DATA[n][1], reverse=True):
                cost=(DATA[i][1]//2*110+99)//100
                if p.g.money>=cost+300:
                    self.act(p,{'type':'unmortgage','property':i}); return
            # Prioritize the increase in rent per dollar, subject to even-building rules & bank supply.
            h_left,ho_left=self.bank_supply()
            choices=[]
            for i,d in DATA.items():
                if self.owners.get(i)!=p.id or not self.can_build(p,i): continue
                group=self.bgroup(i); b=self.buildings.get(i,0)
                if b>=5 or b>min(self.buildings.get(n,0) for n in group) or any(n in self.mortgaged for n in group) or p.g.money<d[4]+300: continue
                if (b==4 and ho_left<1) or (b<4 and h_left<1): continue
                current=RENTS[i][b] if b else RENTS[i][0]*2
                choices.append(((RENTS[i][b+1]-current)/d[4],i))
            if choices:
                self.act(p,{'type':'build','property':max(choices)[1]}); return
            if self.bot_trade(p): return
            self.act(p,{'type':'end'})
