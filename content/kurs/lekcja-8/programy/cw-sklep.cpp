#include <iostream>
using namespace std;

// Napisz funkcję void kupMiecz(int zloto):
//  - gdy złota jest mniej niż 100: wypisz „Za mało złota.” i zakończ funkcję (return;),
//  - w przeciwnym razie: „Kupujesz miecz. Zostaje: X złota.” (X = zloto - 100).

int main()
{
    int zloto;
    cout << "Ile masz złota? ";
    cin >> zloto;
    kupMiecz(zloto);
    return 0;
}
