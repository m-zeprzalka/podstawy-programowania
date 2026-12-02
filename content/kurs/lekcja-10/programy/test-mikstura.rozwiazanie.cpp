#include <iostream>
using namespace std;

class Mikstura
{
public:
    Mikstura(int startowaMoc)
    {
        setMoc(startowaMoc);
    }

    int getMoc()
    {
        return moc;
    }

    void setMoc(int nowaMoc)
    {
        if (nowaMoc < 0)
        {
            moc = 0;
        }
        else
        {
            moc = nowaMoc;
        }
    }

private:
    int moc;
};

int main()
{
    int start;
    int zmiana;
    cin >> start >> zmiana;

    Mikstura mikstura(start);
    cout << "Moc: " << mikstura.getMoc() << endl;
    mikstura.setMoc(zmiana);
    cout << "Moc: " << mikstura.getMoc() << endl;
    return 0;
}
