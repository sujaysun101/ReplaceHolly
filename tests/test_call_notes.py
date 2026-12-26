
import unittest,sys; sys.path.insert(0,"tools")
from call_notes import talk_share, action_items
TURNS=[{"speaker":"rep","text":"hello there friend"},{"speaker":"client","text":"hi"},{"speaker":"rep","text":"Action: send the quote"}]
class T(unittest.TestCase):
 def test_share(self): self.assertEqual(talk_share(TURNS,"client"),12.5)
 def test_actions(self): self.assertEqual(action_items(TURNS),["Action: send the quote"])
if __name__=="__main__": unittest.main()
