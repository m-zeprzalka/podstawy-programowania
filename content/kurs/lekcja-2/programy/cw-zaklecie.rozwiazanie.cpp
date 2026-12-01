#include <iostream>
using namespace std;

int main()
{
    int mocRozdzki;
    int poziomMaga;
    int runy;
    cout << "Moc różdżki, poziom maga i liczba run: ";
    cin >> mocRozdzki >> poziomMaga >> runy;

    cout << "Moc zaklęcia: " << mocRozdzki * poziomMaga * runy << endl;
    return 0;
}
