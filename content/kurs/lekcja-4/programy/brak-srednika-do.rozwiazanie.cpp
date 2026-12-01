#include <iostream>
using namespace std;

int main()
{
    int wybor;
    do
    {
        cout << "Wpisz 0, żeby wyjść: ";
        cin >> wybor;
    } while (wybor != 0);

    cout << "Koniec." << endl;
    return 0;
}
