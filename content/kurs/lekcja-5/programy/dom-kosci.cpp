#include <iostream>
#include <cstdlib>   // rand, srand
#include <ctime>     // time
using namespace std;

int main()
{
    srand(time(NULL));
    // {} = same zera. Używamy licznik[1] … licznik[6], szuflada 0 zostaje nieużywana
    int licznik[7] = {};

    // Rzuć kością 6000 razy i policz, ile razy wypadło każde oczko.
    // Wypisz „1: …” do „6: …”,
    // a na końcu „Razem: …” (suma liczników).

    return 0;
}
